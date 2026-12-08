import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Download, Loader2, SearchX, Share2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { FeedPost, type FeedPostData } from "@/components/amuse/feed-post";
import { HydrationGate, OptionCard, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Post } from "@/domain/types";
import { renderShareCard, saveBlob, shareOrSave } from "@/features/share-card";
import { loadPhotos } from "@/features/visit-photos";
import { draftPost } from "@/guide/guide.functions";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/visits/$visitId/post")({
  head: () => ({
    meta: [
      { title: "Share your visit — amuse" },
      { name: "description", content: "Turn a visit into a share card or a private post." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Composer />
    </HydrationGate>
  ),
});

type Cover = { kind: "photo"; index: number } | { kind: "artwork"; id: string } | null;

/**
 * One place to finish sharing: pick a cover (your photos or a work you explored), edit the
 * title and caption (optionally AI-suggested), choose stats, then share the card through the
 * device's share sheet or save it. Nothing posts automatically (DESIGN_SYSTEM §10).
 */
function Composer() {
  const { visitId } = Route.useParams();
  const { t, loc, lang } = useT();
  const navigate = useNavigate();
  const { state, createPost } = useDemo();
  const visit = state.visits[visitId];
  const explored = visit?.stops.filter((s) => s.status === "visited").map((s) => s.artworkId) ?? [];
  const photos = useMemo(() => loadPhotos(visitId), [visitId]);
  const firstArtWithImage = explored.find((id) => catalogueService.getArtwork(id)?.image);
  const [cover, setCover] = useState<Cover>(
    photos.length
      ? { kind: "photo", index: 0 }
      : explored.length
        ? { kind: "artwork", id: firstArtWithImage ?? explored[0]! }
        : null,
  );
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [showDuration, setShowDuration] = useState(visit?.durationMinutes != null);
  const [showWorks, setShowWorks] = useState(true);
  const [audience, setAudience] = useState<Post["audience"]>("only-me");
  const [status, setStatus] = useState<"idle" | "saving" | "failed" | "needTitle">("idle");
  const [drafting, setDrafting] = useState<"idle" | "busy" | "failed">("idle");
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [sharing, setSharing] = useState(false);

  const collection = visit ? catalogueService.getCollection(visit.collectionId) : undefined;
  const museum = `${collection ? loc(collection.title) : ""} · Madrid`;
  const stats: FeedPostData["stats"] = [];
  if (visit && showDuration && visit.durationMinutes != null) {
    stats.push({
      value: t("common.minutes", { n: visit.durationMinutes }),
      label: t("review.duration"),
    });
  }
  if (showWorks) stats.push({ value: String(explored.length), label: t("review.works") });
  const coverArt = cover?.kind === "artwork" ? catalogueService.getArtwork(cover.id) : undefined;
  const coverSrc =
    cover?.kind === "photo" ? (photos[cover.index] ?? null) : (coverArt?.image?.url ?? null);
  const cardTitle = title.trim() || t("post.titlePlaceholder");
  const statsKey = JSON.stringify(stats);

  // Re-render the share card (debounced) whenever its inputs change.
  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(async () => {
      try {
        const blob = await renderShareCard({
          coverSrc,
          coverKind: cover?.kind ?? null,
          title: cardTitle,
          museum,
          stats: JSON.parse(statsKey) as FeedPostData["stats"],
        });
        if (cancelled) return;
        setCard((old) => {
          if (old) URL.revokeObjectURL(old.url);
          return { blob, url: URL.createObjectURL(blob) };
        });
      } catch {
        if (!cancelled) setCard(null);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [coverSrc, cover?.kind, cardTitle, museum, statsKey]);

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

  const filename = `amuse-${(collection?.title.en ?? "visit").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;

  async function share() {
    if (!card) return;
    setSharing(true);
    const result = await shareOrSave(card.blob, filename, cardTitle);
    setSharing(false);
    if (result === "saved") toast(t("post.cardSaved"));
  }

  async function suggest() {
    setDrafting("busy");
    try {
      const r = await draftPost({
        data: { collectionId: visit!.collectionId, artworkIds: explored.slice(0, 12), lang },
      });
      if (!r.ok) return setDrafting("failed");
      setTitle(r.title);
      setCaption(r.caption);
      setDrafting("idle");
      if (status === "needTitle") setStatus("idle");
    } catch {
      setDrafting("failed");
    }
  }

  async function savePrivately() {
    if (!title.trim()) return setStatus("needTitle");
    setStatus("saving");
    try {
      await createPost({
        visitId,
        title: title.trim(),
        caption: caption.trim(),
        coverArtworkId: cover?.kind === "artwork" ? cover.id : null,
        coverPhoto: cover?.kind === "photo" ? (photos[cover.index] ?? null) : null,
        showDuration,
        showWorks,
        audience: "only-me",
      });
      toast(t("post.savedDone"));
      void navigate({ to: "/profile" });
    } catch {
      setStatus("failed");
    }
  }

  const preview: FeedPostData = {
    id: "preview",
    author: state.demoProfile ? t("profile.demo") : t("profile.guest"),
    initials: "Y",
    date: visit.finishedAt,
    audience,
    title: cardTitle,
    museum,
    coverArtworkId: cover?.kind === "artwork" ? cover.id : null,
    coverPhoto: cover?.kind === "photo" ? (photos[cover.index] ?? null) : null,
    stats,
    caption,
    artworkIds: explored,
  };

  return (
    <Page>
      <Link
        to="/visits/$visitId"
        params={{ visitId }}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("review.title")}
      </Link>
      <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">{t("post.shareTitle")}</h1>
      <p className="mt-2 max-w-[640px] text-ink-muted">{t("post.shareIntro")}</p>

      <div className="mt-8 grid gap-12 md:grid-cols-[1fr_1fr]">
        <div className="space-y-8">
          {/* 1. Cover */}
          <fieldset>
            <legend className="text-[20px] font-bold tracking-[-0.02em]">{t("post.cover")}</legend>
            <p className="text-[14px] text-ink-muted">{t("post.coverHint2")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {photos.map((src, i) => (
                <label
                  key={`p${i}`}
                  className="cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt"
                >
                  <input
                    type="radio"
                    name="cover"
                    className="sr-only"
                    checked={cover?.kind === "photo" && cover.index === i}
                    onChange={() => setCover({ kind: "photo", index: i })}
                  />
                  <span className="sr-only">{t("post.yourPhoto", { n: i + 1 })}</span>
                  <img
                    src={src}
                    alt=""
                    className={cn(
                      "size-20 object-cover",
                      cover?.kind === "photo" &&
                        cover.index === i &&
                        "outline outline-2 outline-offset-2 outline-cobalt",
                    )}
                  />
                </label>
              ))}
              {explored.map((id) => {
                const art = catalogueService.getArtwork(id);
                if (!art) return null;
                const on = cover?.kind === "artwork" && cover.id === id;
                return (
                  <label
                    key={id}
                    className="cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt"
                  >
                    <input
                      type="radio"
                      name="cover"
                      className="sr-only"
                      checked={on}
                      onChange={() => setCover({ kind: "artwork", id })}
                    />
                    <span className="sr-only">{loc(art.title)}</span>
                    <ArtworkImage
                      artwork={art}
                      size="thumb"
                      className={cn(
                        "size-20",
                        on && "outline outline-2 outline-offset-2 outline-cobalt",
                      )}
                    />
                  </label>
                );
              })}
            </div>
            {!photos.length && (
              <p className="mt-2 text-[13px] text-ink-muted">
                {t("post.noPhotos")}{" "}
                <Link
                  to="/visits/$visitId"
                  params={{ visitId }}
                  className="text-cobalt underline underline-offset-2"
                >
                  {t("review.addPhotos")}
                </Link>
              </p>
            )}
          </fieldset>

          {/* 2. Words */}
          <div>
            <div className="flex items-end justify-between gap-3">
              <label htmlFor="post-title" className="block text-[15px] font-bold">
                {t("post.fieldTitle")}
              </label>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 text-cobalt"
                onClick={suggest}
                disabled={drafting === "busy" || !explored.length}
              >
                {drafting === "busy" ? (
                  <Loader2 aria-hidden className="animate-spin" />
                ) : (
                  <Sparkles aria-hidden />
                )}
                {t("post.suggest")}
              </Button>
            </div>
            <input
              id="post-title"
              value={title}
              maxLength={80}
              aria-invalid={status === "needTitle"}
              aria-describedby={status === "needTitle" ? "title-error" : undefined}
              onChange={(e) => {
                setTitle(e.target.value);
                if (status === "needTitle") setStatus("idle");
              }}
              placeholder={t("post.titlePlaceholder")}
              className="mt-2 h-12 w-full rounded-[6px] border border-control-line bg-canvas px-3 text-[16px] aria-[invalid=true]:border-danger"
            />
            {drafting === "failed" && (
              <p role="status" className="mt-2 text-[13px] text-ink-muted">
                {t("post.suggestFailed")}
              </p>
            )}
            {status === "needTitle" && (
              <p id="title-error" role="alert" className="mt-2 text-[14px] text-danger">
                {t("post.needTitle")}
              </p>
            )}
            <label htmlFor="post-caption" className="mt-5 block text-[15px] font-bold">
              {t("post.caption")}
            </label>
            <textarea
              id="post-caption"
              value={caption}
              maxLength={600}
              rows={3}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-2 w-full rounded-[6px] border border-control-line bg-canvas p-3 text-[16px] leading-6"
            />
          </div>

          {/* 3. Stats */}
          <fieldset>
            <legend className="text-[15px] font-bold">{t("post.stats")}</legend>
            <div className="mt-3 space-y-3">
              {visit.durationMinutes != null && (
                <label className="flex items-center justify-between gap-4 text-[15px]">
                  {t("review.duration")}
                  <Switch checked={showDuration} onCheckedChange={setShowDuration} />
                </label>
              )}
              <label className="flex items-center justify-between gap-4 text-[15px]">
                {t("review.works")}
                <Switch checked={showWorks} onCheckedChange={setShowWorks} />
              </label>
            </div>
          </fieldset>
        </div>

        {/* Share card: the main output */}
        <div className="space-y-6">
          <section aria-labelledby="card-title">
            <h2 id="card-title" className="text-[20px] leading-[1.25]">
              {t("post.shareCard2")}
            </h2>
            <div className="mx-auto mt-3 aspect-[4/5] w-full max-w-[360px] border border-line bg-frame">
              {card ? (
                <img
                  src={card.url}
                  alt={t("post.cardAlt", { title: cardTitle })}
                  className="size-full object-contain"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-ink-muted">
                  <Loader2 aria-hidden className="size-5 animate-spin" />
                </div>
              )}
            </div>
            <div className="mx-auto mt-4 flex max-w-[360px] gap-2">
              <Button size="touch" className="flex-1" onClick={share} disabled={!card || sharing}>
                <Share2 aria-hidden /> {t("post.shareCardBtn")}
              </Button>
              <Button
                size="touch"
                variant="outline"
                onClick={() => card && saveBlob(card.blob, filename)}
                disabled={!card}
              >
                <Download aria-hidden /> {t("post.saveImage")}
              </Button>
            </div>
            <p className="mx-auto mt-2 max-w-[360px] text-[13px] text-ink-muted">
              {t("post.instagramHint")}
            </p>
          </section>

          <details className="border-t border-line pt-4">
            <summary className="min-h-11 cursor-pointer text-[15px] font-bold">
              {t("post.alsoSave")}
            </summary>
            <div className="mt-4 space-y-4">
              <FeedPost post={preview} interactive={false} />
              <fieldset>
                <legend className="text-[15px] font-bold">{t("post.audience")}</legend>
                <div className="mt-3 grid gap-2">
                  <OptionCard
                    name="audience"
                    value="only-me"
                    checked={audience === "only-me"}
                    onChange={() => setAudience("only-me")}
                    label={t("post.onlyMe")}
                  />
                  <OptionCard
                    name="audience"
                    value="followers"
                    checked={audience === "followers"}
                    onChange={() => setAudience("followers")}
                    label={t("post.followers")}
                  />
                  <OptionCard
                    name="audience"
                    value="public"
                    checked={audience === "public"}
                    onChange={() => setAudience("public")}
                    label={t("post.public")}
                  />
                </div>
                {audience !== "only-me" && (
                  <p className="mt-3 text-[14px] text-ink-muted">{t("post.notConnected")}</p>
                )}
              </fieldset>
              {status === "failed" && (
                <p role="alert" className="text-danger">
                  {t("save.failed")}
                </p>
              )}
              {audience === "only-me" ? (
                <Button
                  size="touch"
                  variant="outline"
                  onClick={savePrivately}
                  disabled={status === "saving"}
                >
                  {status === "saving" && <Loader2 aria-hidden className="animate-spin" />}
                  {status === "failed" ? t("common.retry") : t("post.savePrivately")}
                </Button>
              ) : (
                <Button size="touch" disabled>
                  {t("post.publish")}
                </Button>
              )}
            </div>
          </details>
        </div>
      </div>
    </Page>
  );
}
