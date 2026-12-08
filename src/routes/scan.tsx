import { createFileRoute } from "@tanstack/react-router";
import { Camera, ImagePlus, LoaderCircle, ScanLine, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useScanResolver } from "@/components/amuse/scan-resolver";
import { HydrationGate } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { allArtworks } from "@/data/catalogue";
import { madridArtworkReferences } from "@/data/madrid/artwork-references";
import type { Artwork } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { normalize } from "@/lib/text";
import { scanCopy } from "@/scanner/copy";
import { LAS_MENINAS_ID } from "@/data/madrid/las-meninas";
import { captureCamera, decodePhoto } from "@/scanner/scan-image";
import { ScanResult, type ResultOrigin } from "@/scanner/scan-result";
import { askScanner } from "@/scanner/scan-worker";
import { catalogueService } from "@/services";

/**
 * Art scanner (docs/ART_SCANNER.md): camera, photo upload or catalogue search. Recognition
 * runs on the device (OpenCV ORB in a web worker) against the reference images. When a visit
 * is active in the same museum the recognised work opens inside that visit (added after the
 * current stop if it is not on the route), keeping the visitor's place. Otherwise the
 * standalone scan result opens. /scan?artworkId=<id> skips recognition (deep links, QR codes).
 */
export const Route = createFileRoute("/scan")({
  validateSearch: (s: Record<string, unknown>): { artworkId?: string } =>
    typeof s["artworkId"] === "string" ? { artworkId: s["artworkId"] } : {},
  head: () => ({ meta: [{ title: "Art Scanner — amuse" }] }),
  component: () => (
    <HydrationGate>
      <ArtScanner />
    </HydrationGate>
  ),
});

type Screen =
  | { kind: "camera" }
  | { kind: "scanning"; photo: string | null }
  | { kind: "possible"; photo: string; artworks: Artwork[] }
  | { kind: "none"; photo: string }
  | { kind: "result"; artwork: Artwork; origin: ResultOrigin };
type CameraStatus = "closed" | "opening" | "live";
type ErrorKey = "cameraError" | "photoError" | "scanError";

const corners = [
  "left-0 top-0 rounded-tl-[14px] border-t-2 border-l-2",
  "right-0 top-0 rounded-tr-[14px] border-t-2 border-r-2",
  "left-0 bottom-0 rounded-bl-[14px] border-b-2 border-l-2",
  "right-0 bottom-0 rounded-br-[14px] border-b-2 border-r-2",
];

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function ArtScanner() {
  const { lang } = useT();
  const copy = scanCopy[lang];
  const [screen, setScreen] = useState<Screen>({ kind: "camera" });
  const [camera, setCamera] = useState<CameraStatus>("closed");
  const [videoReady, setVideoReady] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const enable = useRef<HTMLButtonElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const cameraRequest = useRef(0);
  const pending = useRef<AbortController | null>(null);
  const worker = useRef<Worker | null>(null);
  const resolveInVisit = useScanResolver();
  const { artworkId } = Route.useSearch();
  const linked = useRef(false);

  useEffect(() => {
    if (linked.current || !artworkId) return;
    linked.current = true;
    const artwork = catalogueService.getArtwork(artworkId);
    if (artwork) showResult(artwork, "matched");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per deep link
  }, [artworkId]);

  useEffect(() => {
    const release = () => {
      cameraRequest.current += 1;
      stopTracks(stream.current);
      stream.current = null;
      pending.current?.abort();
      pending.current = null;
      worker.current?.terminate();
      worker.current = null;
    };
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      if (video.current) video.current.srcObject = null;
      setCamera("closed");
      setVideoReady(false);
      setScreen((current) => (current.kind === "scanning" ? { kind: "camera" } : current));
    };
    window.addEventListener("pagehide", release);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pagehide", release);
      window.removeEventListener("pageshow", restore);
      release();
    };
  }, []);

  function closeCamera() {
    cameraRequest.current += 1;
    stopTracks(stream.current);
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setVideoReady(false);
    setCamera("closed");
  }

  async function openCamera() {
    if (camera !== "closed") return;
    setError(null);
    setScreen({ kind: "camera" });
    setCamera("opening");
    const request = ++cameraRequest.current;
    try {
      const feed = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });
      if (request !== cameraRequest.current || !video.current) {
        stopTracks(feed);
        return;
      }
      stream.current = feed;
      video.current.srcObject = feed;
      for (const track of feed.getVideoTracks()) {
        track.addEventListener(
          "ended",
          () => {
            if (stream.current !== feed) return;
            closeCamera();
            setError("cameraError");
          },
          { once: true },
        );
      }
      await video.current.play();
      if (request === cameraRequest.current) {
        setVideoReady(video.current.readyState >= 2);
        setCamera("live");
      }
    } catch {
      if (request === cameraRequest.current) {
        closeCamera();
        setError("cameraError");
      }
    }
  }

  async function scan(
    getCanvas: (signal: AbortSignal) => HTMLCanvasElement | Promise<HTMLCanvasElement>,
  ) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setError(null);
    setScreen({ kind: "scanning", photo: null });
    let stage: ErrorKey = "photoError";
    try {
      // Capture the current video pixels before releasing the camera.
      const image = getCanvas(controller.signal);
      closeCamera();
      const canvas = await image;
      if (controller.signal.aborted) return;
      const photo = canvas.toDataURL("image/jpeg", 0.85);
      setScreen({ kind: "scanning", photo });
      stage = "scanError";
      worker.current ??= new Worker("/art-scanner-worker.js", { name: "amuse-art-scanner" });
      const match = await askScanner(worker.current, canvas, controller.signal);
      if (controller.signal.aborted) return;
      if (match.status === "matched" || match.status === "possible") {
        const artworks = match.ids.flatMap((id) => {
          const artwork = catalogueService.getArtwork(id);
          return artwork && madridArtworkReferences[id]?.status === "ready" ? [artwork] : [];
        });
        const artwork = artworks[0];
        const reference = artwork && madridArtworkReferences[artwork.id];
        if (
          match.status === "matched" &&
          artwork &&
          reference?.status === "ready" &&
          reference.kind === "artwork-view"
        ) {
          showResult(artwork, "matched");
          return;
        }
        if (artworks.length) {
          setScreen({ kind: "possible", photo, artworks });
          return;
        }
      }
      setScreen({ kind: "none", photo });
    } catch {
      if (controller.signal.aborted) return;
      closeCamera();
      worker.current?.terminate();
      worker.current = null;
      setScreen({ kind: "camera" });
      setError(stage);
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  function cancel() {
    pending.current?.abort();
    pending.current = null;
    worker.current?.terminate();
    worker.current = null;
    setScreen({ kind: "camera" });
  }

  function showResult(artwork: Artwork, origin: ResultOrigin) {
    closeCamera();
    worker.current?.terminate();
    worker.current = null;
    if (resolveInVisit(artwork.id, undefined, true)) return;
    setScreen({ kind: "result", artwork, origin });
  }

  if (screen.kind === "result") {
    return (
      <ScanResult
        artwork={screen.artwork}
        origin={screen.origin}
        onReset={() => {
          setScreen({ kind: "camera" });
          requestAnimationFrame(() => enable.current?.focus());
        }}
      />
    );
  }

  const photo = "photo" in screen ? screen.photo : null;
  const scanning = screen.kind === "scanning";
  return (
    <div className="mx-auto max-w-[560px] px-4 py-4 sm:px-7 sm:py-7">
      <section
        aria-labelledby="art-scan-title"
        className="overflow-hidden rounded-[24px] bg-[#18201d] text-white shadow-sm"
      >
        <div className="relative isolate h-[min(56dvh,520px)] min-h-[310px] overflow-hidden">
          <video
            ref={video}
            muted
            playsInline
            autoPlay
            onLoadedData={() => setVideoReady(true)}
            aria-hidden="true"
            className={`absolute inset-0 size-full object-cover ${camera === "live" ? "" : "invisible"}`}
          />
          {photo && (
            <img src={photo} alt="" className="absolute inset-0 size-full object-contain" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/60 via-transparent to-black/65" />
          <h1
            id="art-scan-title"
            className="absolute inset-x-0 top-5 text-center text-[24px] font-bold text-white"
          >
            {copy.title}
          </h1>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[10%] top-[23%] bottom-[21%]"
          >
            {corners.map((corner) => (
              <span key={corner} className={`absolute size-7 border-[#e4efb2] ${corner}`} />
            ))}
          </div>
          {camera === "closed" && screen.kind === "camera" && (
            <ScanLine
              aria-hidden
              strokeWidth={1.2}
              className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 text-[#e4efb2]"
            />
          )}
          <p
            role="status"
            className="absolute inset-x-4 bottom-5 flex items-center justify-center gap-2 text-center font-medium text-white"
          >
            {scanning && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
            {scanning ? copy.looking : camera === "opening" ? copy.starting : copy.aim}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/15 px-4 py-3 sm:px-6">
          <input
            ref={upload}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void scan(() => decodePhoto(file));
            }}
          />
          {scanning ? (
            <Button
              type="button"
              className="mx-auto bg-transparent text-white hover:bg-white/10"
              variant="ghost"
              size="touch"
              onClick={cancel}
            >
              <X aria-hidden /> {copy.cancelled}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                className="bg-transparent text-white hover:bg-white/10"
                variant="ghost"
                size="touch-sm"
                onClick={() => upload.current?.click()}
              >
                <ImagePlus aria-hidden /> {copy.upload}
              </Button>
              {camera === "live" ? (
                <button
                  type="button"
                  aria-label={copy.capture}
                  disabled={!videoReady}
                  className="grid size-[58px] shrink-0 place-items-center rounded-full bg-[#e4efb2] text-[#18201d] ring-2 ring-[#e4efb2] ring-offset-4 ring-offset-[#18201d] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white disabled:opacity-50"
                  onClick={() => {
                    const element = video.current;
                    if (element) void scan(() => captureCamera(element));
                  }}
                >
                  <ScanLine aria-hidden className="size-6" />
                </button>
              ) : (
                <Button
                  ref={enable}
                  type="button"
                  size="touch-sm"
                  className="bg-[#e4efb2] text-[#18201d] hover:bg-[#eff5d3]"
                  disabled={camera === "opening"}
                  onClick={() => void openCamera()}
                >
                  <Camera aria-hidden /> {copy.enable}
                </Button>
              )}
              {camera === "live" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-touch"
                  className="text-white hover:bg-white/10"
                  aria-label={copy.stop}
                  onClick={closeCamera}
                >
                  <X aria-hidden />
                </Button>
              )}
            </>
          )}
        </div>
      </section>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-line p-3 text-sm text-ink">
          {copy[error]}
        </p>
      )}
      {screen.kind === "none" && (
        <div role="status" className="mt-4 rounded-lg border border-line p-4">
          <h2 className="text-[18px]">{copy.noMatch}</h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.noMatchHelp}</p>
        </div>
      )}
      {screen.kind === "possible" && (
        <section className="mt-4 rounded-lg border border-line p-4" aria-labelledby="scan-possible">
          <h2 id="scan-possible" className="text-[18px]">
            {copy.possible}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.possibleHelp}</p>
          <ul className="mt-3 space-y-2">
            {screen.artworks.map((artwork) => (
              <li key={artwork.id}>
                <ArtworkChoice artwork={artwork} onPick={() => showResult(artwork, "confirmed")} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {!scanning && (
        <>
          <div className="mt-3 flex justify-center">
            <Button
              type="button"
              variant="ghost"
              size="touch-sm"
              className="text-cobalt"
              onClick={() =>
                void scan(async (signal) => {
                  const sample = madridArtworkReferences[LAS_MENINAS_ID];
                  if (sample?.status !== "ready") throw new Error("Sample unavailable");
                  const response = await fetch(sample.assetPath, { signal });
                  if (!response.ok) throw new Error("Sample unavailable");
                  return decodePhoto(await response.blob());
                })
              }
            >
              {copy.trySample}
            </Button>
          </div>
          <CatalogueSearch onPick={(artwork) => showResult(artwork, "catalogue")} />
        </>
      )}
    </div>
  );
}

function CatalogueSearch({ onPick }: { onPick: (artwork: Artwork) => void }) {
  const { lang, loc } = useT();
  const copy = scanCopy[lang];
  const [query, setQuery] = useState("");
  const q = normalize(query);
  const results = q
    ? allArtworks.filter((artwork) => {
        const collection = catalogueService.getCollection(artwork.collectionId);
        return normalize(
          [loc(artwork.title), artwork.creator, collection?.title.en, collection?.title.es]
            .filter(Boolean)
            .join(" "),
        ).includes(q);
      })
    : [];
  return (
    <section className="mt-4 border-t border-line pt-4">
      <label htmlFor="scan-search" className="text-[15px] font-bold">
        {copy.search}
      </label>
      <div className="relative mt-2">
        <Search
          aria-hidden
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
        />
        <input
          id="scan-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="h-11 w-full rounded-md border border-control-line bg-surface px-9"
        />
      </div>
      {q &&
        (results.length ? (
          <ul className="mt-2 max-h-80 space-y-2 overflow-auto">
            {results.map((artwork) => (
              <li key={artwork.id}>
                <ArtworkChoice artwork={artwork} onPick={() => onPick(artwork)} />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="mt-2 text-sm text-ink-muted">
            {copy.noSearch}
          </p>
        ))}
    </section>
  );
}

function ArtworkChoice({ artwork, onPick }: { artwork: Artwork; onPick: () => void }) {
  const { loc } = useT();
  const collection = catalogueService.getCollection(artwork.collectionId);
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex min-h-12 w-full items-center gap-3 rounded-md border border-line bg-surface p-2 text-left hover:border-cobalt"
    >
      {artwork.image && (
        <img
          src={artwork.image.url}
          alt=""
          loading="lazy"
          className="size-12 shrink-0 object-contain"
        />
      )}
      <span className="min-w-0">
        <span className="block font-medium">{loc(artwork.title)}</span>
        <span className="block text-xs text-ink-muted">
          {[artwork.creator, collection && loc(collection.title)].filter(Boolean).join(" · ")}
        </span>
      </span>
    </button>
  );
}
