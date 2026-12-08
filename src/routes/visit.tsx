import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";

import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/visit")({
  head: () => ({ meta: [{ title: "Visit — amuse" }] }),
  component: () => (
    <HydrationGate>
      <VisitTab />
    </HydrationGate>
  ),
});

/** Visit tab: the current plan, or "Plan a visit" when none is active. */
function VisitTab() {
  const { t } = useT();
  const { state } = useDemo();
  const active = state.activeRouteId ? state.routes[state.activeRouteId] : undefined;
  if (active) {
    // Resume exactly where the visitor was; before starting, show the plan.
    if (active.started && active.currentIndex !== undefined && active.stops[active.currentIndex]) {
      return (
        <Navigate
          to="/routes/$routeId/stops/$stopId"
          params={{ routeId: active.id, stopId: String(active.currentIndex + 1) }}
          replace
        />
      );
    }
    return <Navigate to="/routes/$routeId" params={{ routeId: active.id }} replace />;
  }
  return (
    <Page>
      <StateMessage
        icon={<RouteIcon />}
        title={t("visit.empty.title")}
        body={t("visit.empty.body")}
        action={
          <Link to="/plan" className={buttonVariants({ size: "touch" })}>
            {t("visit.empty.cta")}
          </Link>
        }
      />
    </Page>
  );
}
