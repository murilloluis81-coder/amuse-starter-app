import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useState } from "react";

import { DemoBadge } from "@/components/amuse/app-shell";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { samplePeople } from "@/data/demo/friends";
import { useT } from "@/i18n/use-t";
import { normalize } from "@/lib/text";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/friends")({
  head: () => ({
    meta: [
      { title: "Friends — amuse" },
      { name: "description", content: "Find and follow people who share museum visits (design preview)." },
      { property: "og:title", content: "Friends — amuse" },
      { property: "og:description", content: "Follow friends' museum visits on amuse." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Friends />
    </HydrationGate>
  ),
});

/** No social backend in Phase 0: sample people only, follow state kept in this browser. */
function Friends() {
  const { t, loc } = useT();
  const { state, toggleFollow, setShowSampleFeed } = useDemo();
  const [query, setQuery] = useState("");
  const q = normalize(query.trim());
  const people = samplePeople.filter((p) => !q || normalize(p.name).includes(q));

  return (
    <Page className="max-w-[680px] pt-5 md:pt-10">
      <h1 className="pr-28 text-[32px] leading-[1.12] md:text-[44px]">{t("friends.title")}</h1>
      <p className="mt-2 text-[15px] text-ink-muted">{t("friends.lead")}</p>

      {!state.showSampleFeed ? (
        <StateMessage
          icon={<Users />}
          title={t("friends.empty.title")}
          body={t("friends.empty.body")}
          action={
            <Button variant="outline" size="touch" onClick={() => setShowSampleFeed(true)}>
              {t("friends.showSample")} <DemoBadge />
            </Button>
          }
        />
      ) : (
        <>
          <label className="mt-6 flex h-12 items-center gap-2 rounded-md border border-line bg-surface px-3">
            <Search aria-hidden className="size-5 text-ink-muted" />
            <span className="sr-only">{t("friends.search")}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("friends.search")}
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-hidden"
            />
          </label>
          <p className="mt-6 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-ink-muted">
            {t("friends.people")} <DemoBadge />
          </p>
          {people.length === 0 ? (
            <p className="mt-4 text-[15px] text-ink-muted">{t("friends.noMatch")}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {people.map((p) => {
                const following = state.following.includes(p.id);
                return (
                  <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-4">
                    <span aria-hidden className="grid size-11 place-items-center rounded-full bg-muted text-[14px] font-bold">
                      {p.initials}
                    </span>
                    <span className="min-w-0">
                      <Link to="/people/$personId" params={{ personId: p.id }} className="block truncate text-[16px] font-bold hover:text-cobalt">{p.name}</Link>
                      <span className="block truncate text-[13px] text-ink-muted">{loc(p.note)}</span>
                    </span>
                    <Button
                      variant={following ? "outline" : "default"}
                      size="touch-sm"
                      aria-pressed={following}
                      onClick={() => toggleFollow(p.id)}
                    >
                      {following ? t("friends.following") : t("friends.follow")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-[13px] text-ink-muted">{t("friends.note")}</p>
        </>
      )}
    </Page>
  );
}
