import { createFileRoute } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";

import { FeedPost } from "@/components/amuse/feed-post";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { samplePost } from "@/data/demo/feed";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "Feed — amuse" },
      {
        name: "description",
        content: "Museum-visit posts from people you follow (design preview).",
      },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Feed />
    </HydrationGate>
  ),
});

/** Following feed. No real social graph in Phase 0: empty state, or one labelled sample post. */
function Feed() {
  const { t, loc } = useT();
  const { state, setShowSampleFeed } = useDemo();
  const museum = catalogueService.getCollection(samplePost.collectionId);

  return (
    <Page className="max-w-[680px]">
      <h1 className="text-[32px] leading-[1.12] md:text-[44px]">{t("feed.title")}</h1>
      <div className="mt-4 border-b border-line" role="tablist" aria-label={t("feed.title")}>
        <span
          role="tab"
          aria-selected="true"
          className="inline-block border-b-2 border-cobalt pb-2 text-[15px] font-bold text-cobalt"
        >
          {t("feed.following")}
        </span>
      </div>

      {state.showSampleFeed ? (
        <div className="mt-6">
          <FeedPost
            post={{
              id: samplePost.id,
              author: samplePost.author,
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
          <Button
            variant="link"
            className="mt-4 h-11 px-0"
            onClick={() => setShowSampleFeed(false)}
          >
            {t("feed.hideSample")}
          </Button>
        </div>
      ) : (
        <StateMessage
          icon={<Newspaper />}
          title={t("feed.empty.title")}
          body={t("feed.empty.body")}
          action={
            <Button variant="outline" size="touch" onClick={() => setShowSampleFeed(true)}>
              {t("feed.showSample")}
            </Button>
          }
        />
      )}
    </Page>
  );
}
