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
  if (active) return <Navigate to="/routes/$routeId" params={{ routeId: active.id }} replace />;
  return (
    <Page>
      <StateMessage
        icon={<RouteIcon />}
        title={t("visit.empty.title")}
        body={t("visit.empty.body")}
        action={
          <Link to="/" className={buttonVariants({ size: "touch" })}>
            {t("visit.empty.cta")}
          </Link>
        }
      />
    </Page>
  );
}
