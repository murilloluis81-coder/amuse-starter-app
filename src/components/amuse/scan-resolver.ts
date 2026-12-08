import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { viewingMinutes } from "@/domain/route";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

/**
 * Resolve a scanned (or chosen) artwork ID inside the current visit:
 * on the route → open that stop; same museum → add it after the current stop and open it;
 * otherwise explain. The visitor's place in the route is kept either way.
 */
export function useScanResolver() {
  const { state, insertStop, setCurrentStop } = useDemo();
  const navigate = useNavigate();
  const { t } = useT();

  /** quiet: return false without a toast when there is no visit or it is another museum. */
  return (artworkId: string, routeId = state.activeRouteId ?? undefined, quiet = false) => {
    const art = catalogueService.getArtwork(artworkId);
    const plan = routeId ? state.routes[routeId] : undefined;
    if (!art) {
      if (!quiet) toast(t("scan.unknown"));
      return false;
    }
    if (!plan) {
      if (!quiet) toast(t("scan.noVisit"));
      return false;
    }
    let index = plan.stops.findIndex((s) => s.artworkId === artworkId);
    if (index < 0) {
      if (
        catalogueService.getCollection(art.collectionId)?.id !==
        catalogueService.getCollection(plan.collectionId)?.id
      ) {
        if (!quiet) toast(t("scan.otherMuseum"));
        return false;
      }
      const minutes = viewingMinutes(art, catalogueService.timingRules, plan.preferences.pace);
      index = insertStop(plan.id, plan.currentIndex ?? 0, artworkId, minutes);
      toast(t("scan.added"));
    }
    setCurrentStop(plan.id, index);
    void navigate({
      to: "/routes/$routeId/stops/$stopId",
      params: { routeId: plan.id, stopId: String(index + 1) },
    });
    return true;
  };
}
