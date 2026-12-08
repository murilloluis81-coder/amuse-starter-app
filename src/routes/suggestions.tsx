import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, Loader2, Landmark, SearchX } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { interestOptions } from "@/data/quiz-config";
import { moodOptions, toPreferences } from "@/data/survey-config";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { recommendOpera } from "@/domain/opera-visit";
import { recommendReina } from "@/domain/reina-visit";
import { AB_MADRID_ID } from "@/data/albarran";
import { recommendAlbarran } from "@/domain/albarran-visit";
import { cityLabel, inDestination } from "@/domain/destination";
import { SourceImage } from "@/components/amuse/source-image";
import { useBuildVisit } from "@/features/use-build-visit";
import { useT } from "@/i18n/use-t";
import { venueLabel } from "@/i18n/venue-label";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/suggestions")({
  head: () => ({
    meta: [
      { title: "Suggested for you — amuse" },
      { name: "description", content: "Museum suggestions from your answers (design preview)." },
      { property: "og:title", content: "Suggested for you — amuse" },
      {
        property: "og:description",
        content: "Find a Madrid visit that fits your interests and time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Suggestions />
    </HydrationGate>
  ),
});

/** "No, help me choose" result: a best-fit supported venue first, then alternatives (DESIGN_SYSTEM §8.3). */
function Suggestions() {
  const { t, loc } = useT();
  const { state, setDraft } = useDemo();
  const navigate = useNavigate();
  const { phase, build } = useBuildVisit();
  const draft = state.draft;
  const prefs = toPreferences(draft);
  const all = catalogueService.listCollections().filter((c) => inDestination(c, draft.destination));
  // Rank guided venues by how many of their works match the visitor's themes (catalogue
  // tags only); ties keep catalogue order. Discovery-only venues are never "best fit".
  const guided = all.filter((c) => c.coverageLevel !== "discovery" || c.id === REINA_ID);
  const score = (id: string) =>
    catalogueService
      .listArtworks(id)
      .filter(
        (a) =>
          a.displayStatus !== "unavailable" && a.themes.some((th) => prefs.interests.includes(th)),
      ).length;
  const quickVisit = recommendOpera(draft);
  const reinaQuickVisit = recommendReina(draft);
  const opera = all.find((c) => c.id === OPERA_ID);
  const reina = all.find((c) => c.id === REINA_ID);
  const abVisit = recommendAlbarran(AB_MADRID_ID, draft);
  const abMadrid = all.find((c) => c.id === AB_MADRID_ID);
  const ranked = [
    ...(abVisit && abMadrid ? [abMadrid] : []),
    ...(quickVisit && opera ? [opera] : []),
    ...(reinaQuickVisit && reina ? [reina] : []),
    ...[...guided]
      .filter((c) => c.id !== REINA_ID || !reinaQuickVisit)
      .sort((a, b) => score(b.id) - score(a.id)),
  ];
  const best = ranked[0];
  const others = ranked.slice(1);
  const themes = prefs.interests
    .filter((th) => best?.themes.includes(th))
    .map((th) => interestOptions.find((o) => o.id === th)?.label)
    .filter((l) => l !== undefined)
    .map((l) => loc(l).toLowerCase());
  const mood = moodOptions.find((m) => m.id === draft.mood);
  const cover = best ? catalogueService.listArtworks(best.id).find((a) => a.image) : undefined;

  return (
    <Page className="max-w-3xl">
      <Link
        to="/plan"
        search={{ branch: "help", step: "review" }}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("sugg.edit")}
      </Link>
      <h1 className="mt-3 text-[32px] leading-[1.12] md:text-[44px]">{t("sugg.title")}</h1>

      {!best ? (
        <StateMessage
          icon={<SearchX />}
          title={t("plan.noMatch.title")}
          body={t("plan.noMatch.body")}
        />
      ) : (
        <section aria-labelledby="best-title" className="mt-8">
          {cover && <ArtworkImage artwork={cover} size="card" className="aspect-[16/9]" />}
          {best.image && (
            <SourceImage
              image={best.image}
              alt={best.image.alt ?? loc(best.title)}
              className="aspect-[16/9]"
              priority
            />
          )}
          <p className="mt-4 text-[13px] font-medium text-ink-muted">
            {t("sugg.best")} · {venueLabel(best, t)}
          </p>
          <h2 id="best-title" className="mt-1 text-[24px] leading-[1.2] md:text-[30px]">
            {loc(best.title)}
          </h2>
          <p className="text-[15px] text-ink-muted">
            {loc(best.subtitle)} · {cityLabel(best)}
          </p>

          {best.id === OPERA_ID && quickVisit?.guide && (
            <div className="mt-4 border border-line p-4">
              <h3 className="text-[17px]">
                {state.lang === "es" ? "Visita breve a la galería" : "Quick gallery visit"}
              </h3>
              <p className="mt-1">
                {quickVisit.guide.title} · {quickVisit.guide.duration_minutes}{" "}
                {state.lang === "es" ? "minutos" : "minutes"}
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">
                {quickVisit.date}
                {quickVisit.time ? ` · ${quickVisit.time} Europe/Madrid` : ""} ·{" "}
                {state.lang === "es"
                  ? "Tiempo dentro de la galería; desplazamiento aparte."
                  : "Time inside the venue; travel is separate."}
              </p>
              {quickVisit.dateOnly && (
                <p className="mt-2 text-[14px]">
                  {state.lang === "es"
                    ? "Consulta el horario de la galería antes de visitar"
                    : "Check gallery hours before visiting"}{" "}
                  · {quickVisit.hours.map((h) => h.join("–")).join(", ")}
                </p>
              )}
              <p className="mt-2 text-[14px]">
                {state.lang === "es"
                  ? "Confirma las obras expuestas al llegar"
                  : "Confirm what’s on display when you arrive"}
              </p>
            </div>
          )}

          {best.id === AB_MADRID_ID && abVisit?.guide && (
            <div className="mt-4 border border-line p-4">
              <h3 className="text-[17px]">
                {state.lang === "es" ? "Visita breve a la galería" : "Quick gallery visit"}
              </h3>
              <p className="mt-1">
                {abVisit.guide.title} · {abVisit.guide.duration_minutes}{" "}
                {state.lang === "es" ? "minutos" : "minutes"}
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">
                {abVisit.date}
                {abVisit.time ? ` · ${abVisit.time} Europe/Madrid` : ""} ·{" "}
                {state.lang === "es" ? "Tramo" : "Session"} {abVisit.session?.join("–")} ·{" "}
                {state.lang === "es"
                  ? "Tiempo dentro de la galería; desplazamiento aparte."
                  : "Time inside the venue; travel is separate."}
              </p>
            </div>
          )}

          {best.id === REINA_ID && reinaQuickVisit?.guide && (
            <div className="mt-4 border border-line p-4">
              <h3 className="text-[17px]">
                {draft.minutes <= 45
                  ? state.lang === "es"
                    ? "Visita centrada al museo"
                    : "Focused museum visit"
                  : state.lang === "es"
                    ? "Guía de la colección"
                    : "Collection looking guide"}
              </h3>
              <p className="mt-1">
                {reinaQuickVisit.guide.title} · {reinaQuickVisit.guide.duration_minutes}{" "}
                {state.lang === "es" ? "minutos" : "minutes"}
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">
                {reinaQuickVisit.date}
                {reinaQuickVisit.time ? ` · ${reinaQuickVisit.time} Europe/Madrid` : ""} ·{" "}
                {state.lang === "es"
                  ? "Tiempo dentro del museo; desplazamiento aparte."
                  : "Time inside the venue; travel is separate."}
              </p>
              <p className="mt-2 text-[14px]">
                {state.lang === "es" ? "Última admisión" : "Last admission"}:{" "}
                {reinaQuickVisit.lastAdmission} ·{" "}
                {state.lang === "es" ? "salida de salas" : "leave gallery areas"}:{" "}
                {reinaQuickVisit.requiredExit}
              </p>
              {reinaQuickVisit.dateOnly && (
                <p className="mt-2 text-[14px] text-ink-muted">
                  {state.lang === "es"
                    ? "Consulta los cambios de horario para esta fecha antes de visitar."
                    : "Check date-specific hours before visiting."}
                </p>
              )}
              <p className="mt-2 text-[14px]">
                {state.lang === "es"
                  ? "Salas y obras son referencias publicadas; confirma su disponibilidad al llegar."
                  : "Rooms and works are published references; confirm availability on arrival."}
              </p>
            </div>
          )}

          <h3 className="mt-6 text-[17px]">{t("sugg.why")}</h3>
          <p className="mt-1 max-w-[640px]">
            {themes.length
              ? t("sugg.reason", { themes: themes.join(", "), minutes: draft.minutes })
              : t("sugg.reasonOpen", { minutes: draft.minutes })}
            {mood && (
              <>
                {" "}
                {t("sugg.mood", {
                  mood: loc(mood.label).toLowerCase(),
                  tone: mood.id === "calm" ? t("sugg.tone.calm") : t("sugg.tone.other"),
                })}
              </>
            )}
          </p>

          <Button
            size="touch"
            className="mt-6"
            disabled={phase.kind === "building"}
            onClick={() => {
              setDraft({ venueId: best.id });
              void build({ ...draft, venueId: best.id }, best.id);
            }}
          >
            {phase.kind === "building" ? (
              <>
                <Loader2 aria-hidden className="animate-spin" /> {t("plan.generating")}
              </>
            ) : (
              t("sugg.choose")
            )}
          </Button>
          {phase.kind === "failed" && phase.result.reason === "no-fit" && (
            <StateMessage
              tone="warning"
              icon={<Clock />}
              title={t("plan.noFit.title", { n: draft.minutes })}
              body={t("plan.noFit.body", { min: phase.result.minimumMinutes })}
              action={
                <Button
                  variant="outline"
                  size="touch-sm"
                  onClick={() =>
                    navigate({ to: "/plan", search: { branch: "help", step: "time" } })
                  }
                >
                  {t("common.edit")}
                </Button>
              }
            />
          )}
          {phase.kind === "error" && (
            <p role="alert" className="mt-4 text-danger">
              {t("plan.error.generic")}
            </p>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="alt-title" className="mt-12 border-t border-line pt-6">
          <h2 id="alt-title" className="text-[20px] leading-[1.25]">
            {t("sugg.alternatives")}
          </h2>
          <ul className="mt-3">
            {others.map((c) => (
              <li key={c.id} className="border-b border-line py-4">
                <Link
                  to="/collections/$collectionId"
                  params={{ collectionId: c.id }}
                  className="group flex items-start gap-3"
                >
                  <Landmark aria-hidden className="mt-1 size-5 shrink-0 text-ink-muted" />
                  <span>
                    <span className="block text-[17px] font-bold group-hover:text-cobalt">
                      {loc(c.title)}
                    </span>
                    <span className="block text-[14px] text-ink-muted">
                      {venueLabel(c, t)} · {loc(c.subtitle)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-6 text-[13px] text-ink-muted">{t("sugg.limit")}</p>
    </Page>
  );
}
