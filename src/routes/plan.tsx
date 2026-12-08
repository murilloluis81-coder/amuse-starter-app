import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, Landmark, Loader2, Search, SearchX } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  ChoiceChip,
  HydrationGate,
  OptionCard,
  SelectRow,
  StateMessage,
} from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { isAlbarranId } from "@/data/albarran";
import { cityLabel, inDestination, resolveDestination } from "@/domain/destination";
import {
  explorationOptions,
  goalOptions,
  imageStyleOptions,
  knowledgeOptions,
  MAX_STYLES,
  mixStyleOption,
  moodOptions,
  OPEN_STYLES_ID,
  screenOf,
  screens,
  steps,
  optionalScreens,
  styleOptions,
  subjectOptions,
  themeOptions,
  timeOptions,
  updateStyleSelection,
  type StepId,
} from "@/data/survey-config";
import type { Localized, SurveyBranch } from "@/domain/types";
import { useBuildVisit } from "@/features/use-build-visit";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { normalize } from "@/lib/text";
import { venueLabel } from "@/i18n/venue-label";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";
import { PlanEntry } from "@/components/amuse/plan-entry";

export const Route = createFileRoute("/plan")({
  validateSearch: (search: Record<string, unknown>): { branch?: SurveyBranch; step?: StepId } => {
    // No step = the planning entry screen ("Do you already know…?").
    if (search["step"] === undefined && search["branch"] === undefined) return {};
    const branch: SurveyBranch = search["branch"] === "help" ? "help" : "known";
    const list = steps[branch];
    const raw = search["step"] as StepId;
    // Old links to a question that now shares a screen open that screen.
    const step = list.includes(raw)
      ? raw
      : (screens[branch].find((g) => g.includes(raw))?.[0] ?? list[0]!);
    return { branch, step };
  },
  head: () => ({
    meta: [
      { title: "Plan your visit — amuse" },
      {
        name: "description",
        content: "A short survey that shapes your museum visit (design preview).",
      },
      { property: "og:title", content: "Plan your visit — amuse" },
      {
        property: "og:description",
        content: "Find a Madrid museum or gallery visit at your pace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <PlanScreen />
    </HydrationGate>
  ),
});

function PlanScreen() {
  const search = Route.useSearch();
  if (!search.step) return <PlanEntry />;
  return <Survey branch={search.branch ?? "known"} step={search.step} />;
}

function Survey({ branch, step }: { branch: SurveyBranch; step: StepId }) {
  const navigate = useNavigate();
  const { t, loc } = useT();
  const { state, setDraft } = useDemo();
  const draft = state.draft;
  const { phase, build, reset } = useBuildVisit();
  const [showErrors, setShowErrors] = useState(false);
  const [customText, setCustomText] = useState(
    (timeOptions as readonly number[]).includes(draft.minutes) ? "" : String(draft.minutes),
  );

  const list = steps[branch];
  const index = list.indexOf(step);
  const group = screenOf(branch, step);
  const on = (id: StepId) => group.includes(id);
  /** Questions after the first on a screen get a smaller heading. */
  const sub = (id: StepId) =>
    group[0] !== id ? "mt-12 [&_legend]:text-[22px] md:[&_legend]:text-[26px]" : "";
  const venue = draft.venueId ? catalogueService.getCollection(draft.venueId) : undefined;
  const minutesValid = Number.isInteger(draft.minutes) && draft.minutes > 0;

  const goto = (target: StepId, b: SurveyBranch = branch) => {
    const s = screenOf(b, target)[0]!;
    setShowErrors(false);
    reset();
    if (b !== draft.branch) setDraft({ branch: b, venueId: b === "help" ? null : draft.venueId });
    void navigate({ to: "/plan", search: { branch: b, step: s } });
  };
  const next = () => {
    if (on("time") && !minutesValid) return setShowErrors(true);
    const n = list[index + 1];
    if (n) goto(n);
  };
  const back = () => (index > 0 ? goto(list[index - 1]!) : navigate({ to: "/plan" }));
  const canSuggest =
    branch === "help" && index >= list.indexOf("time") && draft.theme !== null && minutesValid;

  const toggle = (key: "styles" | "subjects", id: string, max?: number) => {
    const cur = draft[key];
    if (cur.includes(id)) setDraft({ [key]: cur.filter((x) => x !== id) });
    else if (!max || cur.length < max) setDraft({ [key]: [...cur, id] });
  };

  const optionLabel = (opts: { id: string; label: Localized }[], id: string | null) =>
    id ? (opts.find((o) => o.id === id)?.label[state.lang] ?? id) : t("common.notSet");

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-36 pt-4 md:pt-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="touch-sm" className="-ml-3" onClick={back}>
          <ArrowLeft aria-hidden /> {t("common.back")}
        </Button>
        <span className="text-[13px] text-ink-muted">
          {t("survey.progress", { label: t(`stage.${step}`), n: index + 1, total: list.length })}
        </span>
      </div>
      <div className="mt-2 h-0.5 bg-line" aria-hidden>
        <div
          className="h-full bg-cobalt transition-[width] duration-200"
          style={{ width: `${((index + 1) / list.length) * 100}%` }}
        />
      </div>
      <h1 className="sr-only">{branch === "known" ? t("start.yes") : t("start.no")}</h1>

      {branch === "known" && venue && step !== "venue" && (
        <p className="mt-4 flex items-center gap-2 border-b border-line pb-3 text-[15px]">
          <Landmark aria-hidden className="size-4 text-ink-muted" />
          <span className="text-ink-muted">{t("venue.pinned")}</span>
          <span className="font-bold">{loc(venue.title)}</span>
          <button
            type="button"
            onClick={() => goto("venue")}
            className="ml-auto min-h-9 px-1 font-medium text-cobalt underline underline-offset-2"
          >
            {t("venue.change")}
          </button>
        </p>
      )}

      <div className="mt-8">
        {step === "venue" && (
          <VenueStep
            onPick={(id) => {
              setDraft({ venueId: id });
              goto("time");
            }}
            onHelp={() => goto("theme", "help")}
          />
        )}

        {on("time") && (
          <div className={sub("time")}>
            <Question title={t("q.time")} hint={t("time.hint")}>
              <div className="grid grid-cols-2 gap-2">
                {timeOptions.map((m) => (
                  <OptionCard
                    key={m}
                    name="minutes"
                    value={String(m)}
                    checked={draft.minutes === m && customText === ""}
                    onChange={() => {
                      setCustomText("");
                      setDraft({ minutes: m });
                    }}
                    label={t("common.minutes", { n: m })}
                  />
                ))}
              </div>
              <label htmlFor="custom-minutes" className="mt-5 block text-[15px] font-medium">
                {t("time.custom")}
              </label>
              <input
                id="custom-minutes"
                inputMode="numeric"
                value={customText}
                aria-invalid={showErrors && !minutesValid}
                aria-describedby={showErrors && !minutesValid ? "minutes-error" : undefined}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^\d]/g, "").slice(0, 3);
                  setCustomText(v);
                  setDraft({ minutes: v === "" ? 0 : Number(v) });
                }}
                placeholder="45"
                className="mt-2 h-12 w-32 rounded-[6px] border border-control-line bg-canvas px-3 text-[16px] aria-[invalid=true]:border-danger"
              />
              {showErrors && !minutesValid && (
                <p id="minutes-error" role="alert" className="mt-2 text-[14px] text-danger">
                  {t("error.minutes")}
                </p>
              )}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <label className="text-[15px]" htmlFor="visit-date">
                  {state.lang === "es" ? "Fecha de visita (opcional)" : "Visit date (optional)"}
                  <input
                    id="visit-date"
                    type="date"
                    value={draft.visitDate ?? ""}
                    onChange={(e) =>
                      setDraft({
                        visitDate: e.target.value || null,
                        visitTime: e.target.value ? (draft.visitTime ?? null) : null,
                      })
                    }
                    className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-2"
                  />
                </label>
                <label className="text-[15px]" htmlFor="visit-time">
                  {state.lang === "es" ? "Hora en Madrid (opcional)" : "Madrid time (optional)"}
                  <input
                    id="visit-time"
                    type="time"
                    disabled={!draft.visitDate}
                    value={draft.visitTime ?? ""}
                    onChange={(e) => setDraft({ visitTime: e.target.value || null })}
                    className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-2 disabled:opacity-50"
                  />
                </label>
              </div>
            </Question>
          </div>
        )}

        {on("knowledge") && (
          <div className={sub("knowledge")}>
            <Question title={t("q.knowledge")} hint={t("knowledge.hint")}>
              <div className="grid gap-2">
                {knowledgeOptions.map((o) => (
                  <OptionCard
                    key={o.id}
                    name="knowledge"
                    value={o.id}
                    checked={draft.knowledge === o.id}
                    onChange={() => setDraft({ knowledge: o.id })}
                    label={loc(o.label)}
                  />
                ))}
              </div>
            </Question>
          </div>
        )}

        {on("styles") && (
          <div className={sub("styles")}>
            <Question title={t("q.styles")} hint={t("styles.hint")}>
              <p className="mb-3 text-[13px] font-medium text-ink-muted">{t("styles.taste")}</p>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
                {imageStyleOptions.map((o) => {
                  const selected = draft.styles.includes(o.id);
                  const blocked = !selected && draft.styles.length >= MAX_STYLES;
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        disabled={blocked}
                        onClick={() =>
                          setDraft({ styles: updateStyleSelection(draft.styles, o.id) })
                        }
                        className={cn(
                          "w-full text-left disabled:cursor-not-allowed disabled:opacity-50",
                          selected && "text-cobalt",
                        )}
                      >
                        <span
                          className={cn(
                            "relative block aspect-square overflow-hidden bg-frame",
                            selected
                              ? "outline outline-2 outline-cobalt"
                              : "outline outline-1 outline-line",
                          )}
                        >
                          <img
                            src={o.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                          {selected && (
                            <span className="absolute right-2 top-2 flex size-7 items-center justify-center bg-cobalt text-primary-foreground">
                              <Check aria-hidden className="size-5" strokeWidth={2.5} />
                            </span>
                          )}
                        </span>
                        <span
                          className={cn(
                            "mt-2 block text-[15px] leading-5",
                            selected && "font-bold",
                          )}
                        >
                          {loc(o.label)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <ChoiceChip
                  selected={draft.styles.includes(mixStyleOption.id)}
                  disabled={
                    !draft.styles.includes(mixStyleOption.id) && draft.styles.length >= MAX_STYLES
                  }
                  onToggle={() =>
                    setDraft({
                      styles: updateStyleSelection(draft.styles, mixStyleOption.id),
                    })
                  }
                >
                  {loc(mixStyleOption.label)}
                </ChoiceChip>
                <ChoiceChip
                  selected={draft.styles.length === 0}
                  onToggle={() =>
                    setDraft({ styles: updateStyleSelection(draft.styles, OPEN_STYLES_ID) })
                  }
                >
                  {t("common.open")}
                </ChoiceChip>
              </div>
              {draft.styles.length >= MAX_STYLES && (
                <p className="mt-3 text-[14px] text-ink-muted">{t("styles.max")}</p>
              )}
            </Question>
          </div>
        )}

        {on("subjects") && (
          <div className={sub("subjects")}>
            <Question title={t("q.subjects")}>
              <div className="flex flex-wrap gap-2">
                {subjectOptions.map((o) => (
                  <ChoiceChip
                    key={o.id}
                    selected={draft.subjects.includes(o.id)}
                    onToggle={() => toggle("subjects", o.id)}
                  >
                    {loc(o.label)}
                  </ChoiceChip>
                ))}
                <ChoiceChip
                  selected={draft.subjects.length === 0}
                  onToggle={() => setDraft({ subjects: [] })}
                >
                  {t("common.open")}
                </ChoiceChip>
              </div>
            </Question>
          </div>
        )}

        {on("exploration") && (
          <div className={sub("exploration")}>
            <Question title={t("q.exploration")}>
              <div className="grid gap-2">
                {explorationOptions.map((o) => (
                  <OptionCard
                    key={o.id}
                    name="exploration"
                    value={o.id}
                    checked={draft.exploration === o.id}
                    onChange={() => setDraft({ exploration: o.id })}
                    label={loc(o.label)}
                  />
                ))}
              </div>
            </Question>
          </div>
        )}

        {on("favourite") && (
          <div className={sub("favourite")}>
            <Question title={t("q.favourite")} hint={t("favourite.hint")}>
              <label htmlFor="favourite" className="sr-only">
                {t("q.favourite")}
              </label>
              <input
                id="favourite"
                value={draft.favourite}
                maxLength={120}
                onChange={(e) => setDraft({ favourite: e.target.value })}
                placeholder={t("favourite.placeholder")}
                className="h-12 w-full rounded-[6px] border border-control-line bg-canvas px-3 text-[16px]"
              />
              <div className="mt-4">
                <ChoiceChip
                  selected={draft.favourite === ""}
                  onToggle={() => setDraft({ favourite: "" })}
                >
                  {t("favourite.none")}
                </ChoiceChip>
              </div>
            </Question>
          </div>
        )}

        {on("theme") && (
          <div className={sub("theme")}>
            <SingleChoice
              title={t("q.theme")}
              name="theme"
              options={themeOptions}
              value={draft.theme}
              onChange={(v) => setDraft({ theme: v })}
            />
          </div>
        )}
        {on("mood") && (
          <div className={sub("mood")}>
            <SingleChoice
              title={t("q.mood")}
              hint={t("mood.hint")}
              name="mood"
              options={moodOptions}
              value={draft.mood}
              onChange={(v) => setDraft({ mood: v })}
            />
          </div>
        )}
        {on("goal") && (
          <div className={sub("goal")}>
            <SingleChoice
              title={t("q.goal")}
              name="goal"
              options={goalOptions}
              value={draft.goal}
              onChange={(v) => setDraft({ goal: v })}
            />
          </div>
        )}

        {step === "review" && (
          <Question title={branch === "known" ? t("review.known") : t("review.help")}>
            <dl className="border-t border-line">
              {branch === "known" && (
                <ReviewRow
                  label={t("review.museum")}
                  value={venue ? loc(venue.title) : t("common.notSet")}
                  onEdit={() => goto("venue")}
                />
              )}
              {branch === "help" && (
                <>
                  <ReviewRow
                    label={t("review.theme")}
                    value={optionLabel(themeOptions, draft.theme)}
                    onEdit={() => goto("theme")}
                  />
                  <ReviewRow
                    label={t("review.mood")}
                    value={optionLabel(moodOptions, draft.mood)}
                    onEdit={() => goto("mood")}
                  />
                  <ReviewRow
                    label={t("review.goal")}
                    value={optionLabel(goalOptions, draft.goal)}
                    onEdit={() => goto("goal")}
                  />
                </>
              )}
              <ReviewRow
                label={t("review.time")}
                value={t("common.minutes", { n: draft.minutes })}
                onEdit={() => goto("time")}
              />
              <ReviewRow
                label={t("review.knowledge")}
                value={optionLabel(knowledgeOptions, draft.knowledge)}
                onEdit={() => goto("knowledge")}
              />
              <ReviewRow
                label={t("review.styles")}
                value={
                  draft.styles.length
                    ? draft.styles.map((s) => optionLabel(styleOptions, s)).join(", ")
                    : t("common.open")
                }
                onEdit={() => goto("styles")}
              />
              <ReviewRow
                label={t("review.subjects")}
                value={
                  draft.subjects.length
                    ? draft.subjects.map((s) => optionLabel(subjectOptions, s)).join(", ")
                    : t("common.open")
                }
                onEdit={() => goto("subjects")}
              />
              <ReviewRow
                label={t("review.exploration")}
                value={optionLabel(explorationOptions, draft.exploration)}
                onEdit={() => goto("exploration")}
              />
              <ReviewRow
                label={t("review.favourite")}
                value={draft.favourite || t("favourite.none")}
                onEdit={() => goto("favourite")}
              />
            </dl>

            {phase.kind === "failed" && phase.result.reason === "no-fit" && (
              <StateMessage
                tone="warning"
                icon={<Clock />}
                title={t("plan.noFit.title", { n: draft.minutes })}
                body={t("plan.noFit.body", { min: phase.result.minimumMinutes })}
                action={
                  <>
                    <Button
                      size="touch-sm"
                      onClick={() => {
                        const min = (phase.result as { minimumMinutes: number }).minimumMinutes;
                        setDraft({ minutes: min });
                        setCustomText(String(min));
                        reset();
                      }}
                    >
                      {t("plan.noFit.useMin", { min: phase.result.minimumMinutes })}
                    </Button>
                    <Button variant="outline" size="touch-sm" onClick={() => goto("time")}>
                      {t("common.edit")}
                    </Button>
                  </>
                }
              />
            )}
            {phase.kind === "failed" && phase.result.reason !== "no-fit" && (
              <StateMessage
                tone="warning"
                icon={<SearchX />}
                title={t("plan.noMatch.title")}
                body={t("plan.noMatch.body")}
              />
            )}
            {phase.kind === "error" && (
              <p role="alert" className="mt-4 text-danger">
                {t("plan.error.generic")}
              </p>
            )}
            {showErrors && branch === "known" && !venue && (
              <p role="alert" className="mt-4 text-danger">
                {t("plan.needVenue")}
              </p>
            )}
          </Question>
        )}
      </div>

      {step !== "venue" && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-end gap-2 px-5 py-3">
            {canSuggest && step !== "review" && (
              <Button
                variant="outline"
                size="touch"
                className="flex-1 sm:flex-none"
                onClick={() => navigate({ to: "/suggestions" })}
              >
                {t("survey.showSuggestions")}
              </Button>
            )}
            {optionalScreens.includes(step) && (
              <Button
                variant="ghost"
                size="touch"
                onClick={() => {
                  const n = list[index + 1];
                  if (n) goto(n);
                }}
              >
                {t("survey.skip")}
              </Button>
            )}
            {step !== "review" ? (
              <Button size="touch" className="flex-1 sm:flex-none" onClick={next}>
                {t("common.continue")}
              </Button>
            ) : branch === "known" ? (
              <Button
                size="touch"
                className="w-full sm:w-auto"
                disabled={phase.kind === "building"}
                onClick={() => (venue ? void build(draft, venue.id) : setShowErrors(true))}
              >
                {phase.kind === "building" ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin" /> {t("plan.generating")}
                  </>
                ) : (
                  t("review.build")
                )}
              </Button>
            ) : (
              <Button
                size="touch"
                className="w-full sm:w-auto"
                onClick={() => navigate({ to: "/suggestions" })}
              >
                {t("review.find")}
              </Button>
            )}
          </div>
          {phase.kind === "building" && (
            <p
              role="status"
              className="mx-auto max-w-2xl px-5 pb-2 text-right text-[13px] text-ink-muted"
            >
              {t("plan.generatingHint")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Question({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-[32px] font-bold leading-[1.12] tracking-[-0.03em] md:text-[40px]">
        {title}
      </legend>
      {hint && <p className="mt-3 text-[15px] text-ink-muted">{hint}</p>}
      <div className="mt-6">{children}</div>
    </fieldset>
  );
}

function SingleChoice({
  title,
  hint,
  name,
  options,
  value,
  onChange,
}: {
  title: string;
  hint?: string;
  name: string;
  options: { id: string; label: Localized }[];
  value: string | null;
  onChange: (v: string) => void;
}) {
  const { loc } = useT();
  return (
    <Question title={title} {...(hint ? { hint } : {})}>
      <div className="grid gap-2">
        {options.map((o) => (
          <OptionCard
            key={o.id}
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            label={loc(o.label)}
          />
        ))}
      </div>
    </Question>
  );
}

function VenueStep({ onPick, onHelp }: { onPick: (id: string) => void; onHelp: () => void }) {
  const { t, loc } = useT();
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const q = normalize(query);
  // Same city filter as Discovery: only venues in the destination being browsed.
  const typedCity = resolveDestination(query);
  const destination = typedCity ?? state.draft.destination;
  const all = catalogueService.listCollections().filter((c) => inDestination(c, destination));
  const looking = (c: (typeof all)[number]) =>
    c.id === OPERA_ID || c.id === REINA_ID || isAlbarranId(c.id);
  const match = (c: (typeof all)[number]) =>
    !q || Boolean(typedCity) || normalize(`${c.title.en} ${c.title.es}`).includes(q);
  // Guided venues always listed; discovery-only venues appear when searching, so the visitor
  // learns a missing museum exists but isn't guided yet (DESIGN_SYSTEM §8.2).
  const results = [
    ...all.filter((c) => (c.coverageLevel !== "discovery" || looking(c)) && match(c)),
    ...(q
      ? all.filter((c) => c.coverageLevel === "discovery" && !looking(c) && match(c)).slice(0, 8)
      : []),
  ];

  return (
    <Question title={t("q.venue")}>
      <div className="relative">
        <label htmlFor="venue-search" className="sr-only">
          {t("venue.search")}
        </label>
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted"
        />
        <input
          id="venue-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("venue.search")}
          className="h-12 w-full rounded-[6px] border border-control-line bg-canvas pl-10 pr-3 text-[16px]"
        />
      </div>
      {results.length === 0 ? (
        <div className="mt-6">
          <p className="text-[20px] font-bold leading-[1.25]">{t("venue.none")}</p>
          <p className="mt-1 text-ink-muted">{t("venue.noneHelp")}</p>
          <Button variant="outline" size="touch-sm" className="mt-4" onClick={onHelp}>
            {t("venue.helpChoose")}
          </Button>
        </div>
      ) : (
        <div className="mt-4 border-t border-line">
          {results.map((c) => {
            const guided = c.coverageLevel !== "discovery" || looking(c);
            return (
              <SelectRow
                key={c.id}
                icon={<Landmark />}
                title={loc(c.title)}
                hint={guided ? `${loc(c.subtitle)} · ${cityLabel(c)}` : t("venue.discoveryNote")}
                meta={
                  <span className="mt-1 block text-[13px] text-ink-muted">{venueLabel(c, t)}</span>
                }
                disabled={!guided}
                onClick={() => onPick(c.id)}
              />
            );
          })}
        </div>
      )}
      <p className="mt-6 text-[13px] text-ink-muted">{t("venue.dbNote")}</p>
      <Button variant="link" className="mt-2 h-auto px-0 text-[15px]" onClick={onHelp}>
        {t("venue.helpChoose")}
      </Button>
    </Question>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  const { t } = useT();
  return (
    <div className="flex items-center gap-3 border-b border-line py-3">
      <div className="min-w-0 flex-1">
        <dt className="text-[13px] text-ink-muted">{label}</dt>
        <dd className="text-[16px]">{value}</dd>
      </div>
      <Button
        variant="ghost"
        size="touch-sm"
        className="text-cobalt"
        onClick={onEdit}
        aria-label={`${t("common.edit")}: ${label}`}
      >
        {t("common.edit")}
      </Button>
    </div>
  );
}
