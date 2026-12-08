import type { Collection } from "@/domain/types";
import type { StringKey } from "./strings";
import { REINA_ID } from "@/data/reina";

/** Coverage label for a venue: guided vs discovery, demo vs real data. */
export function venueLabel(c: Collection, t: (key: StringKey) => string): string {
  if (c.id === REINA_ID) return t("venue.lookingReal");
  if (c.venue?.venueType === "Gallery") return "Gallery";
  if (c.coverageLevel === "discovery")
    return c.demo ? t("venue.discovery") : t("venue.discoveryReal");
  return c.demo ? t("venue.guided") : t("venue.guidedReal");
}
