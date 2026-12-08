import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ImagePlus, Loader2, Lock, SearchX, X } from "lucide-react";
import { useState } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DataBadge } from "@/components/amuse/app-shell";
import { HydrationGate, Page, Stat, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import type { StopStatus } from "@/domain/types";
import { downscale, loadPhotos, MAX_PHOTOS, savePhotos } from "@/features/visit-photos";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/visits/$visitId/")({
  head: () => ({
    meta: [
      { title: "Your visit — amuse" },
      {
        name: "description",
        content: "Review explored works, add a note and rating (design preview).",
      },
    ],
  }),
  component: () => (
    <HydrationGate>
      <VisitReview />
    </HydrationGate>
  ),
});

/** Finish visit (DESIGN_SYSTEM §8.8): explicit review, private note, optional 1–10 rating. */
function VisitReview() {
  const { visitId } = Route.useParams();
  const { t, loc, lang } = useT();
  const { state, saveVisit } = useDemo();
  const visit = state.visits[visitId];
  const [note, setNote] = useState(visit?.reflection ?? "");
  const [rating, setRating] = useState<number | null>(visit?.rating ?? null);
  // Photos are downscaled on the device and kept for this browser session (never uploaded),
  // so they are still there when the visitor creates a post.
  const [photos, setPhotosState] = useState<string[]>(() => loadPhotos(visitId));
  const setPhotos = (update: (p: string[]) => string[]) =>
    setPhotosState((p) => {
      const next = update(p);
      savePhotos(visitId, next);
      return next;
    });
  const [status, setStatus] = useState<"idle" | "saving" | "failed">("idle");

  if (!visit) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("review.notFound")}
          action={
            <Link
              to="/profile"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {t("nav.profile")}
            </Link>
          }
        />
      </Page>
    );
  }

  const collection = catalogueService.getCollection(visit.collectionId);
  const explored = visit.stops.filter((s) => s.status === "visited");
  const date = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(visit.finishedAt));
  const groups: { status: StopStatus; label: string }[] = [
    { status: "visited", label: t("review.explored") },
    { status: "skipped", label: t("review.skipped") },
    { status: "planned", label: t("review.notReached") },
  ];

  async function save() {
    setStatus("saving");
    try {
      await saveVisit(visitId, { reflection: note, rating });
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Page className="max-w-3xl">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
        <span>{visit.sample ? t("profile.sampleVisit") : date}</span>
        {collection && <DataBadge status={collection.dataStatus} />}
      </div>
      <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">{t("review.title")}</h1>
      <p className="mt-1 text-[17px]">{collection ? loc(collection.title) : ""} · Madrid</p>

      <dl className="mt-6 flex gap-10 border-y border-line py-5">
        <Stat
          value={
            visit.durationMinutes !== null ? t("common.minutes", { n: visit.durationMinutes }) : "—"
          }
          label={
            visit.durationMinutes !== null ? t("review.duration") : t("review.durationUnknown")
          }
        />
        <Stat value={explored.length} label={t("review.works")} />
      </dl>

      <div className="mt-8 space-y-8">
        {groups.map((g) => {
          const items = visit.stops.filter((s) => s.status === g.status);
          return (
            <section key={g.status} aria-labelledby={`g-${g.status}`}>
              <h2 id={`g-${g.status}`} className="text-[20px] leading-[1.25]">
                {g.label} · {items.length}
              </h2>
              {items.length === 0 ? (
                <p className="mt-2 text-ink-muted">{t("review.none")}</p>
              ) : (
                <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {items.map((s) => {
                    const art = catalogueService.getArtwork(s.artworkId);
                    if (!art) return null;
                    return (
                      <li key={s.artworkId}>
                        <ArtworkImage
                          artwork={art}
                          size="thumb"
                          className={cn("aspect-square", g.status !== "visited" && "opacity-60")}
                        />
                        <p className="mt-1.5 text-[13px] leading-[1.35]">{loc(art.title)}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {visit.saved ? (
        <section className="mt-10 border-t border-line pt-6" aria-live="polite">
          <p className="flex items-center gap-2 text-[15px] text-success">
            <Check aria-hidden className="size-4" /> {t("review.saved")}
          </p>
          {visit.rating !== null && (
            <p className="mt-3 text-[15px]">{t("profile.rating", { n: visit.rating })}</p>
          )}
          {visit.reflection && (
            <p className="mt-3 flex gap-2 text-[16px]">
              <Lock aria-hidden className="mt-1 size-4 shrink-0 text-ink-muted" />{" "}
              {visit.reflection}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/visits/$visitId/post"
              params={{ visitId }}
              className={buttonVariants({ size: "touch" })}
            >
              {t("review.createPost")} <ArrowRight aria-hidden />
            </Link>
            <Link to="/profile" className={buttonVariants({ variant: "outline", size: "touch" })}>
              {t("review.done")}
            </Link>
          </div>
        </section>
      ) : (
        <section className="mt-10 space-y-8 border-t border-line pt-6">
          <div>
            <label
              htmlFor="note"
              className="flex items-center gap-2 text-[20px] font-bold leading-[1.25] tracking-[-0.02em]"
            >
              <Lock aria-hidden className="size-4 text-ink-muted" /> {t("review.note")}
            </label>
            <p id="note-hint" className="mt-1 text-[14px] text-ink-muted">
              {t("review.noteHint")}
            </p>
            <textarea
              id="note"
              aria-describedby="note-hint"
              value={note}
              maxLength={1000}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="mt-3 w-full rounded-[6px] border border-control-line bg-canvas p-3 text-[16px] leading-6"
            />
          </div>

          <fieldset>
            <legend className="text-[20px] font-bold leading-[1.25] tracking-[-0.02em]">
              {t("review.rating")}
            </legend>
            <p className="mt-1 text-[14px] text-ink-muted">{t("review.ratingHint")}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <label
                  key={n}
                  className="has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt"
                >
                  <input
                    type="radio"
                    name="rating"
                    value={n}
                    checked={rating === n}
                    onChange={() => setRating(n)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "flex size-11 cursor-pointer items-center justify-center rounded-[6px] border text-[16px] tabular-nums",
                      rating === n
                        ? "border-cobalt bg-cobalt font-bold text-primary-foreground"
                        : "border-control-line hover:border-ink",
                    )}
                  >
                    {n}
                  </span>
                </label>
              ))}
            </div>
            {rating !== null && (
              <Button variant="link" className="mt-1 h-11 px-0" onClick={() => setRating(null)}>
                {t("review.ratingClear")}
              </Button>
            )}
          </fieldset>

          <div>
            <h2 className="text-[20px] leading-[1.25]">{t("review.photos")}</h2>
            <p className="mt-1 text-[14px] text-ink-muted">{t("review.photosHint")}</p>
            {photos.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {photos.map((src, i) => (
                  <li key={i} className="relative">
                    <img src={src} alt="" className="size-20 object-cover" />
                    <button
                      type="button"
                      aria-label={`${t("common.close")} ${i + 1}`}
                      onClick={() => setPhotos((p) => p.filter((x) => x !== src))}
                      className="absolute right-0 top-0 flex size-7 items-center justify-center bg-ink text-surface"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label
              className={cn(
                buttonVariants({ variant: "outline", size: "touch-sm" }),
                "mt-3 cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt",
              )}
            >
              <ImagePlus aria-hidden /> {t("review.addPhotos")}
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={async (e) => {
                  const room = Math.max(0, MAX_PHOTOS - photos.length);
                  const files = Array.from(e.target.files ?? []).slice(0, room);
                  e.target.value = "";
                  const added = (await Promise.allSettled(files.map((f) => downscale(f))))
                    .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
                    .map((r) => r.value);
                  if (added.length) setPhotos((p) => [...p, ...added]);
                }}
              />
            </label>
          </div>

          {status === "failed" && (
            <p role="alert" className="text-[15px] text-danger">
              {t("save.failed")}
            </p>
          )}
          <Button size="touch" onClick={save} disabled={status === "saving"}>
            {status === "saving" && <Loader2 aria-hidden className="animate-spin" />}
            {status === "failed" ? t("common.retry") : t("review.save")}
          </Button>
        </section>
      )}
    </Page>
  );
}
