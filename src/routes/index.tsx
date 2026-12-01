import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Landmark, MapPin, Sparkles } from "lucide-react";

import { HydrationGate, SelectRow } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { steps } from "@/data/survey-config";
import type { SurveyBranch } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "amuse — Art at your pace." },
      {
        name: "description",
        content:
          "Plan a personal museum visit in Madrid. Design preview with fictional sample content.",
      },
      { property: "og:title", content: "amuse — Art at your pace." },
      {
        property: "og:description",
        content: "A museum companion shaped around you (design preview).",
      },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Start />
    </HydrationGate>
  ),
});

/** First entry opens straight into the survey (DESIGN_SYSTEM §8.1): no landing page in between. */
function Start() {
  const { t, loc } = useT();
  const { state, setDraft } = useDemo();
  const navigate = useNavigate();
  const active = state.activeRouteId ? state.routes[state.activeRouteId] : undefined;
  const activeVenue = active ? catalogueService.getCollection(active.collectionId) : undefined;

  function choose(branch: SurveyBranch) {
    // Shared answers are kept; switching to "help" drops the hard venue constraint.
    setDraft({ branch, venueId: branch === "help" ? null : state.draft.venueId });
    const first = branch === "known" && state.draft.venueId ? "time" : steps[branch][0]!;
    void navigate({ to: "/plan", search: { branch, step: first } });
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8 md:pt-16">
      <p className="flex items-center gap-1.5 text-[14px] font-medium text-ink">
        <MapPin aria-hidden className="size-4" /> {t("start.location")}
      </p>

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
            className={buttonVariants({ size: "touch", className: "mt-4" })}
          >
            {t("start.continue")} <ArrowRight aria-hidden />
          </Link>
        </section>
      )}

      <h1 className="mt-8 text-[40px] leading-[1.06] md:text-[56px]">
        {active ? t("start.new") : t("start.title")}
      </h1>
      <h2 className="mt-6 text-[24px] font-medium leading-[1.2] tracking-[-0.02em] md:text-[28px]">
        {t("start.q")}
      </h2>

      <div className="mt-6 border-t border-line">
        <SelectRow
          icon={<Landmark />}
          title={t("start.yes")}
          hint={t("start.yesHint")}
          onClick={() => choose("known")}
        />
        <SelectRow
          icon={<Sparkles />}
          title={t("start.no")}
          hint={t("start.noHint")}
          onClick={() => choose("help")}
        />
      </div>

      <p className="mt-6 text-[13px] text-ink-muted">{t("start.madrid")}</p>
      <p className="mt-12 text-[13px] text-ink-muted">
        {t("brand.slogan")} {t("brand.supporting")}
      </p>
    </div>
  );
}
