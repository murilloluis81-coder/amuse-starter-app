import { LEGACY_REINA_ID, REINA_ID, reinaData, reinaVenue } from "@/data/reina";
import { exhibitionStatus, madridDateTime } from "./opera-visit";
import { toPreferences } from "@/data/survey-config";
import type { SurveyDraft } from "@/domain/types";

const clockMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(`${date}T12:00:00Z`)) &&
  new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date;

/** Fits an editorial guide inside published hours, last admission and the required exit time. */
export function reinaVisit(
  date: string,
  time: string | null,
  budget: number,
  interests: string[] = [],
) {
  const dateValid = validDate(date);
  const timeValid = time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const weekday = dateValid
    ? new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Europe/Madrid" })
        .format(new Date(`${date}T12:00:00Z`))
        .toLowerCase()
    : "tuesday";
  const weekly = reinaVenue.weekly_hours as Record<string, string[][]>;
  const annualClosure = reinaVenue.closures.annual_month_days.includes(date.slice(5));
  const dateNeedsCheck = reinaVenue.closures.local_holidays_to_recheck.includes(date.slice(5));
  const hours = dateValid && !annualClosure ? (weekly[weekday] ?? []) : [];
  const window = hours[0];
  const open = window?.[0] ?? null;
  const close = window?.[1] ?? null;
  const lastAdmission = close
    ? clock(clockMinutes(close) - reinaVenue.last_admission_minutes_before_close)
    : null;
  const requiredExit = close
    ? clock(clockMinutes(close) - reinaVenue.visitor_exit_minutes_before_close)
    : null;
  const start = time ?? open;
  const afterLastAdmission = Boolean(start && lastAdmission && start > lastAdmission);
  const insideWindow = Boolean(
    start && open && requiredExit && start >= open && start < requiredExit && !afterLastAdmission,
  );
  const available = insideWindow
    ? Math.max(0, Math.min(budget, clockMinutes(requiredExit!) - clockMinutes(start!)))
    : 0;
  const eligible = reinaData.visit_guides.filter((guide) => guide.duration_minutes <= available);
  const interestSet = new Set(interests);
  const scored = eligible
    .map((guide) => ({
      guide,
      matches: guide.interest_tags.filter((tag) => interestSet.has(tag)).length,
    }))
    .sort((a, b) => b.matches - a.matches || b.guide.duration_minutes - a.guide.duration_minutes);
  const guide = Number.isFinite(budget) && budget > 0 ? scored[0]?.guide : undefined;
  const reason =
    !dateValid || !timeValid
      ? "invalid"
      : annualClosure
        ? "holiday"
        : dateNeedsCheck
          ? "check-date"
          : hours.length === 0
            ? "closed"
            : afterLastAdmission
              ? "last-admission"
              : !insideWindow
                ? "closed"
                : !guide
                  ? "too-short"
                  : "fits";
  return {
    date,
    time,
    hours,
    open,
    close,
    lastAdmission,
    requiredExit,
    available,
    guide,
    reason,
    dateOnly: time === null,
    matchedInterests: scored[0]?.matches ?? 0,
  };
}

export function reinaSurveyInterests(draft: SurveyDraft) {
  const styleAliases: Record<string, string> = {
    classical: "classical_figurative",
    abstract: "abstract_geometric",
    graphic: "bold_graphic",
  };
  return [
    ...draft.styles,
    ...draft.styles.map((id) => styleAliases[id]).filter((id) => id !== undefined),
    ...draft.subjects,
    ...toPreferences(draft).interests,
    ...(draft.goal === "highlights" ? ["modern_art", "history"] : []),
  ];
}

export function recommendReina(draft: SurveyDraft, now = new Date()) {
  if (
    draft.branch !== "help" ||
    (draft.venueId && draft.venueId !== REINA_ID && draft.venueId !== LEGACY_REINA_ID) ||
    draft.minutes < 30 ||
    draft.minutes > 90
  )
    return undefined;
  const local = madridDateTime(now);
  const result = reinaVisit(
    draft.visitDate || local.date,
    draft.visitDate ? draft.visitTime || null : local.time,
    draft.minutes,
    reinaSurveyInterests(draft),
  );
  return result.guide ? result : undefined;
}

export function reinaExhibitionStatus(start: string, end: string, date: string) {
  return exhibitionStatus(start, end, date);
}
