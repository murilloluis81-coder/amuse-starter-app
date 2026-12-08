import { operaData, operaVenue, OPERA_ID } from "@/data/opera";

export function madridDateTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}
export function exhibitionStatus(
  start: string,
  end: string,
  date: string,
): "Upcoming" | "Past" | "On view" {
  return date < start ? "Upcoming" : date > end ? "Past" : "On view";
}
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export function operaVisit(date: string, time: string | null, budget: number) {
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T12:00:00Z`)) &&
    new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date;
  const calendar = operaVenue.holiday_calendars.find((c) => c.year === Number(date.slice(0, 4)));
  const holiday = calendar?.dates.includes(date) ?? false;
  const day = validDate
    ? new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Europe/Madrid" })
        .format(new Date(`${date}T12:00:00Z`))
        .toLowerCase()
    : "sunday";
  const weekly = operaVenue.weekly_hours as Record<string, string[][]>;
  const hours = holiday || !validDate ? [] : (weekly[day] ?? []);
  const exhibition = operaData.exhibitions.find(
    (e) => exhibitionStatus(e.starts_on, e.ends_on, date) === "On view",
  );
  const validTime = time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const window =
    time === null
      ? hours.reduce<string[] | undefined>(
          (best, h) =>
            !best ||
            minutes(h[1] ?? "00:00") - minutes(h[0] ?? "00:00") >
              minutes(best[1] ?? "00:00") - minutes(best[0] ?? "00:00")
              ? h
              : best,
          undefined,
        )
      : hours.find(
          (h) =>
            minutes(time) >= minutes(h[0] ?? "00:00") && minutes(time) < minutes(h[1] ?? "00:00"),
        );
  const remaining = window
    ? minutes(window[1] ?? "00:00") - minutes(time ?? window[0] ?? "00:00")
    : 0;
  const available = Math.min(budget, remaining);
  const guide =
    validDate && validTime && calendar && Number.isFinite(budget) && budget > 0
      ? operaData.visit_guides
          .filter(
            (g) => g.exhibition_id === (exhibition?.id ?? null) && g.duration_minutes <= available,
          )
          .sort((a, b) => b.duration_minutes - a.duration_minutes)[0]
      : undefined;
  const reason =
    !validDate || !validTime
      ? "invalid"
      : !calendar
        ? "unknown-calendar"
        : holiday
          ? "holiday"
          : !window
            ? "closed"
            : !guide
              ? "too-short"
              : "fits";
  return {
    date,
    time,
    hours,
    holiday,
    exhibition,
    guide,
    remaining,
    reason,
    dateOnly: time === null,
  };
}
export function recommendOpera(
  input: {
    branch: string | null;
    venueId: string | null;
    minutes: number;
    visitDate?: string | null;
    visitTime?: string | null;
  },
  now = new Date(),
) {
  if (
    input.branch !== "help" ||
    (input.venueId && input.venueId !== OPERA_ID) ||
    input.minutes < 15 ||
    input.minutes > 45
  )
    return undefined;
  const local = madridDateTime(now);
  const result = operaVisit(
    input.visitDate || local.date,
    input.visitDate ? input.visitTime || null : local.time,
    input.minutes,
  );
  return result.guide ? result : undefined;
}
