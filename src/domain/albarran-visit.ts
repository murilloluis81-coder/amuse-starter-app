/** Published-hours and guide-fit rules for the two Albarrán Bourdais galleries (Europe/Madrid). */
import { AB_MAO_ID, albarranData, albarranVenue, isAlbarranId } from "@/data/albarran";
import { resolveDestination } from "./destination";
import { exhibitionStatus, madridDateTime } from "./opera-visit";
import type { SurveyDraft } from "./types";

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const isDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !Number.isNaN(Date.parse(`${d}T12:00:00Z`)) &&
  new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d;

export type AlbarranReason =
  "invalid" | "confirm-date" | "closed" | "between-sessions" | "too-short" | "fits";

export const albarranExhibitions = (venueId: string, date: string) =>
  albarranData.exhibitions
    .filter((e) => e.venue_id === venueId)
    .map((e) => ({ ...e, status: exhibitionStatus(e.starts_on, e.ends_on, date) }));

/**
 * A guide is offered only if it fits inside ONE published session from the chosen time
 * (or the longest session that day when no time is given), so a visit can never span a break.
 */
export function albarranVisit(venueId: string, date: string, time: string | null, budget: number) {
  const venue = albarranVenue(venueId);
  const validTime = time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const valid =
    Boolean(venue) && isDate(date) && validTime && Number.isFinite(budget) && budget > 0;
  const day = isDate(date)
    ? new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Europe/Madrid" })
        .format(new Date(`${date}T12:00:00Z`))
        .toLowerCase()
    : "";
  const sessions = venue ? ((venue.weekly_hours as Record<string, string[][]>)[day] ?? []) : [];
  const checkList = (venue as { dates_requiring_direct_check?: string[] } | undefined)
    ?.dates_requiring_direct_check;
  const confirmDate = checkList?.includes(date) ?? false;
  const session =
    time === null
      ? [...sessions].sort((a, b) => toMin(b[1]!) - toMin(b[0]!) - (toMin(a[1]!) - toMin(a[0]!)))[0]
      : sessions.find((s) => toMin(time) >= toMin(s[0]!) && toMin(time) < toMin(s[1]!));
  const remaining = session ? toMin(session[1]!) - toMin(time ?? session[0]!) : 0;
  const available = Math.min(budget, remaining);
  const exhibitions = albarranExhibitions(venueId, date);
  const current = exhibitions.find((e) => e.status === "On view");
  const fitting = albarranData.visit_guides
    .filter((g) => g.venue_id === venueId && g.duration_minutes <= available)
    .filter((g) => g.exhibition_id === null || g.exhibition_id === current?.id);
  // Prefer the longest guide; on a tie prefer the one written for the exhibition on view.
  const guide =
    valid && !confirmDate && session
      ? fitting.sort(
          (a, b) =>
            b.duration_minutes - a.duration_minutes ||
            Number(b.exhibition_id !== null) - Number(a.exhibition_id !== null),
        )[0]
      : undefined;
  const reason: AlbarranReason = !valid
    ? "invalid"
    : confirmDate
      ? "confirm-date"
      : sessions.length === 0
        ? "closed"
        : !session
          ? "between-sessions"
          : !guide
            ? "too-short"
            : "fits";
  return {
    venueId,
    date,
    time,
    sessions,
    session,
    remaining,
    current,
    exhibitions,
    guide,
    reason,
    dateOnly: time === null,
  };
}

/** Survey suggestion: same destination, 15–45 minutes, kept selection, Maó never automatic. */
export function recommendAlbarran(venueId: string, draft: SurveyDraft, now = new Date()) {
  const venue = albarranVenue(venueId);
  if (!venue || draft.branch !== "help") return undefined;
  if (draft.venueId && draft.venueId !== venueId) return undefined;
  if ((resolveDestination(draft.destination) ?? "madrid") !== venue.city_id) return undefined;
  if (draft.minutes < 15 || draft.minutes > 45) return undefined;
  if (
    (venue as { require_confirmed_opening_for_automatic_visit_recommendation?: boolean })
      .require_confirmed_opening_for_automatic_visit_recommendation ||
    venueId === AB_MAO_ID
  )
    return undefined;
  const local = madridDateTime(now);
  const r = albarranVisit(
    venueId,
    draft.visitDate || local.date,
    draft.visitDate ? draft.visitTime || null : local.time,
    draft.minutes,
  );
  return r.guide ? r : undefined;
}
export { isAlbarranId };
