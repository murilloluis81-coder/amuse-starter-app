import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, Loader2, SearchX } from "lucide-react";
import { useState } from "react";

import { ChoiceChip, HydrationGate, OptionCard, StateMessage } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { DEMO_COLLECTION_ID } from "@/data/demo/collection";
import {
  depthOptions,
  familiarityOptions,
  interestOptions,
  paceOptions,
  timePresets,
} from "@/data/quiz-config";
import { validatePreferences } from "@/domain/route";
import type { Lang, PlanResult } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { plannerService } from "@/services";
import { useDemo } from "@/state/demo-store";

const TOTAL = 4;

export const Route = createFileRoute("/plan")({
  validateSearch: (search: Record<string, unknown>): { step: number } => {
    const n = Number(search["step"]);
    return { step: Number.isInteger(n) && n >= 1 && n <= TOTAL ? n : 1 };
  },
  head: () => ({
    meta: [
      { title: "Plan your visit — amuse" },
      { name: "description", content: "Choose interests, time and pace (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <PlanPage />
    </HydrationGate>
  ),
});

type Phase =
  | { kind: "idle" }
  | { kind: "generating" }
  | { kind: "failed"; result: Exclude<PlanResult, { ok: true }> }
  | { kind: "error" };

function PlanPage() {
  const { step } = Route.useSearch();
  const navigate = useNavigate();
  const { t, loc } = useT();
  const { state, setDraft, createRoute } = useDemo();
  const draft = state.draft;
  const [showErrors, setShowErrors] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [customText, setCustomText] = useState(
    (timePresets as readonly number[]).includes(draft.minutes) ? "" : String(draft.minutes),
  );

  const issues = validatePreferences(draft);
  const stepIssue =
    step === 1 ? issues.includes("interests") : step === 3 ? issues.includes("minutes") : false;
  const goto = (n: number) => {
    setShowErrors(false);
    setPhase({ kind: "idle" });
    void navigate({ to: "/plan", search: { step: n } });
  };

  function next() {
    if (stepIssue) {
      setShowErrors(true);
      return;
    }
    goto(step + 1);
  }

  async function generate() {
    if (issues.length) {
      goto(issues.includes("interests") ? 1 : 3);
      return;
    }
    setPhase({ kind: "generating" });
    try {
      const result = await plannerService.generate(draft, DEMO_COLLECTION_ID);
      if (result.ok) {
        const id = createRoute(result.plan);
        void navigate({ to: "/routes/$routeId", params: { routeId: id } });
      } else {
        setPhase({ kind: "failed", result });
      }
    } catch {
      setPhase({ kind: "error" });
    }
  }

  const toggleInterest = (id: string) => {
    const has = draft.interests.includes(id);
    const interests = has ? draft.interests.filter((i) => i !== id) : [...draft.interests, id];
    setDraft({ interests, surpriseMe: interests.length === 0 ? draft.surpriseMe : false });
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-32 pt-6 md:pt-10">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="touch-sm"
          className="-ml-3"
          onClick={() => (step > 1 ? goto(step - 1) : navigate({ to: "/" }))}
        >
          <ArrowLeft aria-hidden /> {t("common.back")}
        </Button>
        <span className="text-sm text-ink-muted">{t("plan.step", { n: step, total: TOTAL })}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <div
          className="h-full rounded-full bg-cobalt transition-[width] duration-200"
          style={{ width: `${(step / TOTAL) * 100}%` }}
        />
      </div>
      <h1 className="mt-6 font-sans text-sm font-normal tracking-normal text-ink-muted">
        {t("plan.title")}
      </h1>

      {step === 1 && (
        <fieldset className="mt-1">
          <legend className="font-serif text-[30px] leading-[36px] md:text-[36px] md:leading-[42px]">
            {t("plan.interests.q")}
          </legend>
          <p className="mt-2 text-ink-muted">{t("plan.interests.hint")}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {interestOptions.map((o) => (
              <ChoiceChip
                key={o.id}
                selected={draft.interests.includes(o.id)}
                onToggle={() => toggleInterest(o.id)}
              >
                {loc(o.label)}
              </ChoiceChip>
            ))}
          </div>
          <div className="mt-6 border-t border-line pt-6">
            <ChoiceChip
              selected={draft.surpriseMe && draft.interests.length === 0}
              onToggle={() =>
                setDraft({
                  surpriseMe: !draft.surpriseMe || draft.interests.length > 0,
                  interests: [],
                })
              }
            >
              {t("plan.surprise")}
            </ChoiceChip>
            <p className="mt-2 text-sm text-ink-muted">{t("plan.surpriseHint")}</p>
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <div className="mt-1 space-y-10">
          <fieldset>
            <legend className="font-serif text-[30px] leading-[36px] md:text-[36px] md:leading-[42px]">
              {t("plan.familiarity.q")}
            </legend>
            <p className="mt-2 text-ink-muted">{t("plan.familiarity.hint")}</p>
            <div className="mt-6 grid gap-2">
              {familiarityOptions.map((o) => (
                <OptionCard
                  key={o.id}
                  name="familiarity"
                  value={o.id}
                  checked={draft.familiarity === o.id}
                  onChange={() => setDraft({ familiarity: o.id })}
                  label={loc(o.label)}
                  hint={loc(o.hint)}
                />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-[20px] font-medium">{t("plan.depth.q")}</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {depthOptions.map((o) => (
                <OptionCard
                  key={o.id}
                  name="depth"
                  value={o.id}
                  checked={draft.depth === o.id}
                  onChange={() => setDraft({ depth: o.id })}
                  label={loc(o.label)}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div className="mt-1 space-y-10">
          <fieldset>
            <legend className="font-serif text-[30px] leading-[36px] md:text-[36px] md:leading-[42px]">
              {t("plan.time.q")}
            </legend>
            <div className="mt-6 grid grid-cols-3 gap-2">
              {timePresets.map((m) => (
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
            <label htmlFor="custom-minutes" className="mt-4 block text-[15px] font-medium">
              {t("plan.time.custom")}
            </label>
            <input
              id="custom-minutes"
              inputMode="numeric"
              value={customText}
              aria-invalid={showErrors && issues.includes("minutes")}
              aria-describedby={
                showErrors && issues.includes("minutes") ? "minutes-error" : undefined
              }
              onChange={(e) => {
                const v = e.target.value.replace(/[^\d]/g, "").slice(0, 3);
                setCustomText(v);
                setDraft({ minutes: v === "" ? 0 : Number(v) });
              }}
              placeholder="45"
              className="mt-2 h-12 w-32 rounded-[10px] border border-control-line bg-surface px-3 text-[16px] aria-[invalid=true]:border-danger"
            />
            {showErrors && issues.includes("minutes") && (
              <p id="minutes-error" role="alert" className="mt-2 text-sm text-danger">
                {t("plan.error.minutes")}
              </p>
            )}
          </fieldset>
          <fieldset>
            <legend className="text-[20px] font-medium">{t("plan.pace.q")}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {paceOptions.map((o) => (
                <OptionCard
                  key={o.id}
                  name="pace"
                  value={o.id}
                  checked={draft.pace === o.id}
                  onChange={() => setDraft({ pace: o.id })}
                  label={loc(o.label)}
                  hint={loc(o.hint)}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 4 && (
        <div className="mt-1 space-y-8">
          <fieldset>
            <legend className="font-serif text-[30px] leading-[36px] md:text-[36px] md:leading-[42px]">
              {t("plan.lang.q")}
            </legend>
            <div className="mt-6 grid grid-cols-2 gap-2">
              {(["en", "es"] as Lang[]).map((l) => (
                <OptionCard
                  key={l}
                  name="lang"
                  value={l}
                  checked={draft.lang === l}
                  onChange={() => setDraft({ lang: l })}
                  label={l === "en" ? "English" : "Español"}
                />
              ))}
            </div>
          </fieldset>
          <section
            aria-labelledby="review-title"
            className="rounded-2xl border border-line bg-surface p-5"
          >
            <h2 id="review-title" className="text-[20px] leading-[26px]">
              {t("plan.review")}
            </h2>
            <dl className="mt-3 divide-y divide-line">
              <ReviewRow
                label={t("plan.summary.interests")}
                value={
                  draft.interests.length
                    ? draft.interests
                        .map((i) => loc(interestOptions.find((o) => o.id === i)!.label))
                        .join(", ")
                    : t("plan.surprise")
                }
                onEdit={() => goto(1)}
              />
              <ReviewRow
                label={t("plan.summary.familiarity")}
                value={`${loc(familiarityOptions.find((o) => o.id === draft.familiarity)!.label)} · ${loc(depthOptions.find((o) => o.id === draft.depth)!.label)}`}
                onEdit={() => goto(2)}
              />
              <ReviewRow
                label={`${t("plan.summary.time")} · ${t("plan.summary.pace")}`}
                value={`${t("common.minutes", { n: draft.minutes })} · ${loc(paceOptions.find((o) => o.id === draft.pace)!.label)}`}
                onEdit={() => goto(3)}
              />
            </dl>
          </section>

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
                      setPhase({ kind: "idle" });
                    }}
                  >
                    {t("plan.noFit.useMin", { min: phase.result.minimumMinutes })}
                  </Button>
                  <Button variant="outline" size="touch-sm" onClick={() => goto(3)}>
                    {t("plan.edit")}
                  </Button>
                </>
              }
            />
          )}
          {phase.kind === "failed" && phase.result.reason === "no-match" && (
            <StateMessage
              tone="warning"
              icon={<SearchX />}
              title={t("plan.noMatch.title")}
              body={t("plan.noMatch.body")}
              action={
                <Button variant="outline" size="touch-sm" onClick={() => goto(1)}>
                  {t("plan.edit")}
                </Button>
              }
            />
          )}
          {phase.kind === "error" && (
            <p role="alert" className="rounded-[10px] bg-frame p-4 text-danger">
              {t("plan.error.generic")}
            </p>
          )}
        </div>
      )}

      {showErrors && step === 1 && issues.includes("interests") && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {t("plan.error.interests")}
        </p>
      )}

      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-5 py-3">
          {step < TOTAL ? (
            <Button size="touch" className="w-full sm:ml-auto sm:w-auto" onClick={next}>
              {t("common.continue")}
            </Button>
          ) : (
            <Button
              size="touch"
              className="w-full sm:ml-auto sm:w-auto"
              onClick={generate}
              disabled={phase.kind === "generating"}
            >
              {phase.kind === "generating" ? (
                <>
                  <Loader2 aria-hidden className="animate-spin" /> {t("plan.generating")}
                </>
              ) : (
                t("plan.generate")
              )}
            </Button>
          )}
        </div>
        {phase.kind === "generating" && (
          <p
            role="status"
            className="mx-auto max-w-2xl px-5 pb-2 text-center text-sm text-ink-muted sm:text-right"
          >
            {t("plan.generatingHint")}
          </p>
        )}
      </div>
    </div>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  const { t } = useT();
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <dt className="text-sm text-ink-muted">{label}</dt>
        <dd className="text-[15px]">{value}</dd>
      </div>
      <Button
        variant="ghost"
        size="touch-sm"
        onClick={onEdit}
        aria-label={`${t("plan.edit")}: ${label}`}
      >
        {t("plan.edit")}
      </Button>
    </div>
  );
}
