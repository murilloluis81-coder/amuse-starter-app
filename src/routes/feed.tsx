import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plus, Users } from "lucide-react";

import { FeedPost } from "@/components/amuse/feed-post";
import { DemoBadge } from "@/components/amuse/app-shell";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { samplePost } from "@/data/demo/feed";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "amuse — Friends' museum visits" },
      {
        name: "description",
        content: "See friends' museum visits and plan your own in Madrid (design preview).",
      },
      { property: "og:title", content: "amuse — Friends' museum visits" },
      {
        property: "og:description",
        content: "A museum companion built around friends' visits (design preview).",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Feed />
    </HydrationGate>
  ),
});

/** Feed: friends' visits. No social backend in Phase 0, so only a labelled sample post. */
function Feed() {
  const { t, loc } = useT();
  const { state, setShowSampleFeed } = useDemo();
  const museum = catalogueService.getCollection(samplePost.collectionId);
  const active = state.activeRouteId ? state.routes[state.activeRouteId] : undefined;
  const activeVenue = active ? catalogueService.getCollection(active.collectionId) : undefined;
  const showPost = state.showSampleFeed && state.following.includes(samplePost.authorId);

  return (
    <Page className="max-w-[680px] pt-5 md:pt-10">
      <Link to="/plan" className={cn(buttonVariants({ size: "touch" }), "w-full bg-ink text-canvas hover:bg-ink/90 sm:w-auto")}>
        <Plus aria-hidden /> {t("feed.plan")}
      </Link>

      {active && (
        <section aria-labelledby="active-title" className="mt-6 border-y border-line py-5">
          <h2 id="active-title" className="text-[20px] leading-[1.25]">
            {t("start.active")}
          </h2>
          {activeVenue && (
            <p className="mt-1 text-[15px] text-ink-muted">{loc(activeVenue.title)}</p>
          )}
          <Link
            to="/routes/$routeId"
            params={{ routeId: active.id }}
            className={buttonVariants({ variant: "outline", size: "touch-sm", className: "mt-4" })}
          >
            {t("feed.resume")} <ArrowRight aria-hidden />
          </Link>
        </section>
      )}

      <h1 className="mt-8 text-[32px] leading-[1.12] md:text-[44px]">{t("feed.title")}</h1>

      {showPost ? (
        <div className="mt-6">
          <FeedPost
            post={{
              id: samplePost.id,
              author: samplePost.author,
              authorId: samplePost.authorId,
              initials: samplePost.initials,
              date: samplePost.date,
              audience: samplePost.audience,
              title: loc(samplePost.title),
              museum: `${museum ? loc(museum.title) : ""} · Madrid`,
              coverArtworkId: samplePost.coverArtworkId,
              stats: [
                {
                  value: t("common.minutes", { n: samplePost.durationMinutes }),
                  label: t("review.duration"),
                },
                { value: String(samplePost.worksExplored), label: t("review.works") },
              ],
              caption: loc(samplePost.caption),
              artworkIds: samplePost.artworkIds,
              sample: true,
            }}
          />
          <Button variant="link" className="mt-4 h-11 px-0" onClick={() => setShowSampleFeed(false)}>
            {t("feed.hideSample")}
          </Button>
        </div>
      ) : (
        <StateMessage
          icon={<Users />}
          title={t("feed.empty.title")}
          body={t("feed.empty.body")}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/friends" className={buttonVariants({ variant: "outline", size: "touch" })}>
                {t("nav.friends")}
              </Link>
              {!state.showSampleFeed && (
                <Button variant="ghost" size="touch" onClick={() => setShowSampleFeed(true)}>
                  {t("feed.showSample")} <DemoBadge />
                </Button>
              )}
            </div>
          }
        />
      )}
    </Page>
  );
}
