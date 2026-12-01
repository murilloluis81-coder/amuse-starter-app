import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, SearchX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { Logo } from "@/components/amuse/app-shell";
import { FeedPost, type FeedPostData } from "@/components/amuse/feed-post";
import { HydrationGate, OptionCard, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Post } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/visits/$visitId/post")({
  head: () => ({
    meta: [
      { title: "Create a post — amuse" },
      { name: "description", content: "Turn a visit into a post (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Composer />
    </HydrationGate>
  ),
});

/** Composer prefilled only from facts of this visit; nothing posts automatically (DESIGN_SYSTEM §10). */
function Composer() {
  const { visitId } = Route.useParams();
  const { t, loc } = useT();
  const navigate = useNavigate();
  const { state, createPost } = useDemo();
  const visit = state.visits[visitId];
  const explored = visit?.stops.filter((s) => s.status === "visited").map((s) => s.artworkId) ?? [];
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [cover, setCover] = useState<string | null>(explored[0] ?? null);
  const [showDuration, setShowDuration] = useState(visit?.durationMinutes != null);
  const [showWorks, setShowWorks] = useState(true);
  const [audience, setAudience] = useState<Post["audience"]>("only-me");
  const [status, setStatus] = useState<"idle" | "saving" | "failed" | "needTitle">("idle");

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
  const museum = `${collection ? loc(collection.title) : ""} · Madrid`;
  const stats: FeedPostData["stats"] = [];
  if (showDuration && visit.durationMinutes != null) {
    stats.push({
      value: t("common.minutes", { n: visit.durationMinutes }),
      label: t("review.duration"),
    });
  }
  if (showWorks) stats.push({ value: String(explored.length), label: t("review.works") });

  const preview: FeedPostData = {
    id: "preview",
    author: state.demoProfile ? t("profile.demo") : t("profile.guest"),
    initials: "Y",
    date: visit.finishedAt,
    audience,
    title: title || t("post.titlePlaceholder"),
    museum,
    coverArtworkId: cover,
    stats,
    caption,
    artworkIds: explored,
  };

  async function savePrivately() {
    if (!title.trim()) return setStatus("needTitle");
    setStatus("saving");
    try {
      await createPost({
        visitId,
        title: title.trim(),
        caption: caption.trim(),
        coverArtworkId: cover,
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

  return (
    <Page>
      <Link
        to="/visits/$visitId"
        params={{ visitId }}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("review.title")}
      </Link>
      <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">{t("post.title")}</h1>
      <p className="mt-2 max-w-[640px] text-ink-muted">{t("post.intro")}</p>

      <div className="mt-8 grid gap-12 md:grid-cols-[1fr_1fr]">
        <form className="space-y-7" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor="post-title" className="block text-[15px] font-bold">
              {t("post.fieldTitle")}
            </label>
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
            {status === "needTitle" && (
              <p id="title-error" role="alert" className="mt-2 text-[14px] text-danger">
                {t("post.needTitle")}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="post-caption" className="block text-[15px] font-bold">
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

          {explored.length > 0 && (
            <fieldset>
              <legend className="text-[15px] font-bold">{t("post.cover")}</legend>
              <p className="text-[14px] text-ink-muted">{t("post.coverHint")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {explored.map((id) => {
                  const art = catalogueService.getArtwork(id);
                  if (!art) return null;
                  return (
                    <label
                      key={id}
                      className="cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt"
                    >
                      <input
                        type="radio"
                        name="cover"
                        className="sr-only"
                        checked={cover === id}
                        onChange={() => setCover(id)}
                      />
                      <span className="sr-only">{loc(art.title)}</span>
                      <ArtworkImage
                        artwork={art}
                        size="thumb"
                        className={cn(
                          "size-20",
                          cover === id ? "outline outline-2 outline-offset-2 outline-cobalt" : "",
                        )}
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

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
            <Button size="touch" onClick={savePrivately} disabled={status === "saving"}>
              {status === "saving" && <Loader2 aria-hidden className="animate-spin" />}
              {status === "failed" ? t("common.retry") : t("post.savePrivately")}
            </Button>
          ) : (
            <Button size="touch" disabled aria-describedby="publish-note">
              {t("post.publish")}
            </Button>
          )}
          {audience !== "only-me" && (
            <p id="publish-note" className="sr-only">
              {t("post.notConnected")}
            </p>
          )}
        </form>

        <div className="space-y-10">
          <section aria-labelledby="preview-title">
            <h2
              id="preview-title"
              className="mb-4 text-[13px] font-bold tracking-normal text-ink-muted"
            >
              {t("post.preview")}
            </h2>
            <FeedPost post={preview} interactive={false} />
          </section>

          <section aria-labelledby="card-title">
            <h2
              id="card-title"
              className="mb-4 text-[13px] font-bold tracking-normal text-ink-muted"
            >
              {t("post.shareCard")}
            </h2>
            <ShareCard title={preview.title} museum={museum} stats={stats} artworkIds={explored} />
            <p className="mt-3 text-[13px] text-ink-muted">{t("post.shareCardNote")}</p>
          </section>
        </div>
      </div>
    </Page>
  );
}

/** "Visit sequence" template at 4:5 (1080 × 1350): white, thumbnails, one cobalt connecting line. */
function ShareCard({
  title,
  museum,
  stats,
  artworkIds,
}: {
  title: string;
  museum: string;
  stats: FeedPostData["stats"];
  artworkIds: string[];
}) {
  return (
    <div className="mx-auto flex aspect-[4/5] max-w-[340px] flex-col border border-line bg-canvas p-[6%]">
      <p className="text-[22px] font-bold leading-[1.1] tracking-[-0.03em]">{title}</p>
      <p className="mt-1 text-[12px] text-ink-muted">{museum}</p>
      <div className="relative mt-5 flex-1">
        <span aria-hidden className="absolute bottom-3 left-[18px] top-3 w-0.5 bg-cobalt" />
        <ol className="relative flex h-full flex-col justify-around">
          {artworkIds.slice(0, 4).map((id) => {
            const art = catalogueService.getArtwork(id);
            return art ? (
              <li key={id} className="flex items-center gap-3">
                <ArtworkImage artwork={art} size="thumb" className="size-10 shrink-0" />
              </li>
            ) : null;
          })}
        </ol>
      </div>
      {stats.length > 0 && (
        <dl className="mt-4 flex gap-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[10px] text-ink-muted">{s.label}</dt>
              <dd className="text-[18px] font-bold leading-none">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-4 border-t border-line pt-3">
        <Logo className="w-[88px] md:w-[88px]" />
      </div>
    </div>
  );
}
