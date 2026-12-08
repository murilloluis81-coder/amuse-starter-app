import type { Collection } from "@/domain/types";
import type { StringKey } from "./strings";

/** Coverage label for a venue: guided vs discovery, demo vs real data. */
export function venueLabel(c: Collection, t: (key: StringKey) => string): string {
  if (c.venue?.venueType === "Gallery") return "Gallery";
  if (c.coverageLevel === "discovery")
    return c.demo ? t("venue.discovery") : t("venue.discoveryReal");
  return c.demo ? t("venue.guided") : t("venue.guidedReal");
}
