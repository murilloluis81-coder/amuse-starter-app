import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Lock } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — amuse" },
      { name: "description", content: "Saved visits, saved works and settings (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Profile />
    </HydrationGate>
  ),
});

const tabClass =
  "rounded-none border-b-2 border-transparent bg-transparent px-0 pb-2 text-[15px] text-ink shadow-none data-[state=active]:border-cobalt data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-cobalt data-[state=active]:shadow-none";

function Profile() {
  const { t, loc, lang } = useT();
  const { state, loadSampleJourney } = useDemo();
  const visits = Object.values(state.visits)
    .filter((v) => v.saved)
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  const posts = Object.values(state.posts).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const savedPlans = state.savedRouteIds
    .map((id) => state.routes[id])
    .filter((r) => r !== undefined);
  const dateFmt = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Page className="max-w-3xl">
      <header className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-ink text-[22px] font-bold text-surface"
        >
          {state.demoProfile ? "D" : "G"}
        </span>
        <div>
          <h1 className="text-[24px] leading-[1.2] md:text-[30px]">
            {state.demoProfile ? t("profile.demo") : t("profile.guest")}
          </h1>
          <p className="text-[14px] text-ink-muted">
            {t("profile.visitsCount", { n: visits.length })}
          </p>
        </div>
      </header>

      <Tabs defaultValue="visits" className="mt-8">
        <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-line bg-transparent p-0">
          <TabsTrigger value="visits" className={tabClass}>
            {t("profile.tabVisits")}
          </TabsTrigger>
          <TabsTrigger value="saved" className={tabClass}>
            {t("profile.tabSaved")}
          </TabsTrigger>
          <TabsTrigger value="about" className={tabClass}>
            {t("profile.tabAbout")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="visits" className="mt-6">
          {visits.length === 0 && posts.length === 0 && savedPlans.length === 0 ? (
            <StateMessage
              icon={<BookOpen />}
              title={t("profile.empty.title")}
              body={t("profile.empty.body")}
              action={
                <>
                  <Link to="/discover" className={buttonVariants({ size: "touch" })}>
                    {t("profile.empty.cta")}
                  </Link>
                  <Button variant="ghost" size="touch" onClick={loadSampleJourney}>
                    {t("demo.loadSample")}
                  </Button>
                </>
              }
            />
          ) : (
            <div className="space-y-10">
              {posts.length > 0 && (
                <section aria-labelledby="posts-title">
                  <h2 id="posts-title" className="text-[20px] leading-[1.25]">
                    {t("profile.posts")}
                  </h2>
                  <ul className="mt-2">
                    {posts.map((p) => {
                      const cover = p.coverArtworkId
                        ? catalogueService.getArtwork(p.coverArtworkId)
                        : undefined;
                      return (
                        <li
                          key={p.id}
                          className="flex items-center gap-4 border-b border-line py-4"
                        >
                          {cover && (
                            <ArtworkImage
                              artwork={cover}
                              size="thumb"
                              className="size-16 shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[17px] font-bold">{p.title}</p>
                            <p className="flex items-center gap-1 text-[13px] text-ink-muted">
                              <Lock aria-hidden className="size-3.5" /> {t("profile.private")} ·{" "}
                              {dateFmt.format(new Date(p.createdAt))}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {visits.length > 0 && (
                <section aria-labelledby="visits-title">
                  <h2 id="visits-title" className="text-[20px] leading-[1.25]">
                    {t("profile.tabVisits")}
                  </h2>
                  <ul className="mt-2">
                    {visits.map((v) => {
                      const explored = v.stops.filter((s) => s.status === "visited");
                      const collection = catalogueService.getCollection(v.collectionId);
                      return (
                        <li key={v.id} className="border-b border-line">
                          <Link
                            to="/visits/$visitId"
                            params={{ visitId: v.id }}
                            className="group flex items-center gap-4 py-4"
                          >
                            <div className="flex shrink-0 gap-1">
                              {explored.slice(0, 3).map((s) => {
                                const art = catalogueService.getArtwork(s.artworkId);
                                return art ? (
                                  <ArtworkImage
                                    key={s.artworkId}
                                    artwork={art}
                                    size="thumb"
                                    className="size-14"
                                  />
                                ) : null;
                              })}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[17px] font-bold group-hover:text-cobalt">
                                {collection ? loc(collection.title) : ""}
                              </p>
                              <p className="text-[13px] text-ink-muted">
                                {v.sample ? `${t("profile.sampleVisit")} · ` : ""}
                                {dateFmt.format(new Date(v.finishedAt))} ·{" "}
                                {t("profile.worksCount", { n: explored.length })}
                                {v.rating !== null && ` · ${t("profile.rating", { n: v.rating })}`}
                              </p>
                            </div>
                            <ArrowRight aria-hidden className="size-4 text-ink-muted" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {savedPlans.length > 0 && (
                <section aria-labelledby="plans-title">
                  <h2 id="plans-title" className="text-[20px] leading-[1.25]">
                    {t("profile.savedPlans")}
                  </h2>
                  <ul className="mt-2">
                    {savedPlans.map((r) => (
                      <li key={r.id} className="border-b border-line">
                        <Link
                          to="/routes/$routeId"
                          params={{ routeId: r.id }}
                          className="group flex items-center gap-4 py-4"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[17px] font-bold group-hover:text-cobalt">
                              {loc(catalogueService.getCollection(r.collectionId)!.title)}
                            </p>
                            <p className="text-[13px] text-ink-muted">
                              {t("common.about", { n: r.breakdown.total })} ·{" "}
                              {t("visit.stops", { n: r.stops.length })} · {t("demo.badge")}
                            </p>
                          </div>
                          <ArrowRight aria-hidden className="size-4 text-ink-muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved" className="mt-6">
          {state.savedArtworkIds.length === 0 ? (
            <p className="text-ink-muted">{t("profile.savedEmpty")}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
              {state.savedArtworkIds.map((id) => {
                const art = catalogueService.getArtwork(id);
                return art ? (
                  <li key={id}>
                    <ArtworkImage artwork={art} className="aspect-square" />
                    <p className="mt-2 text-[15px] font-bold leading-[1.25]">{loc(art.title)}</p>
                    <p className="text-[13px] text-ink-muted">{art.creator}</p>
                  </li>
                ) : null;
              })}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="about" className="mt-6">
          <p className="max-w-[640px] text-[16px]">{t("profile.about")}</p>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
