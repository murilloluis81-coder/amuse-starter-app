import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { goalOptions, moodOptions, toPreferences } from "@/data/survey-config";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { isAlbarranId } from "@/data/albarran";
import type { PlanResult, SurveyDraft } from "@/domain/types";
import { plannerService } from "@/services";
import { useDemo } from "@/state/demo-store";

export type BuildPhase =
  | { kind: "idle" }
  | { kind: "building" }
  | { kind: "failed"; result: Exclude<PlanResult, { ok: true }> }
  | { kind: "error" };

/** Turns survey answers into a checked visit plan; prevents duplicate requests and keeps the draft on failure. */
export function useBuildVisit() {
  const { createRoute } = useDemo();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<BuildPhase>({ kind: "idle" });
  const busy = useRef(false);

  async function build(draft: SurveyDraft, venueId: string) {
    if (venueId === OPERA_ID || venueId === REINA_ID || isAlbarranId(venueId)) {
      void navigate({ to: "/collections/$collectionId", params: { collectionId: venueId } });
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setPhase({ kind: "building" });
    try {
      const result = await plannerService.generate(toPreferences(draft), venueId, {
        ...(draft.favourite ? { favourite: draft.favourite } : {}),
        ...(draft.mood
          ? { mood: moodOptions.find((o) => o.id === draft.mood)?.label.en ?? draft.mood }
          : {}),
        ...(draft.goal
          ? { goal: goalOptions.find((o) => o.id === draft.goal)?.label.en ?? draft.goal }
          : {}),
      });
      if (result.ok) {
        const id = createRoute(result.plan);
        void navigate({ to: "/routes/$routeId", params: { routeId: id } });
        setPhase({ kind: "idle" });
      } else {
        setPhase({ kind: "failed", result });
      }
    } catch {
      setPhase({ kind: "error" });
    } finally {
      busy.current = false;
    }
  }

  return { phase, build, reset: () => setPhase({ kind: "idle" }) };
}
