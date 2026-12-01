import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";

import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/routes/")({
  head: () => ({ meta: [{ title: "My route — amuse" }] }),
  component: () => (
    <HydrationGate>
      <MyRoute />
    </HydrationGate>
  ),
});

function MyRoute() {
  const { t } = useT();
  const { state } = useDemo();
  const active = state.activeRouteId && state.routes[state.activeRouteId];
  if (active) return <Navigate to="/routes/$routeId" params={{ routeId: active.id }} replace />;
  return (
    <Page>
      <StateMessage
        icon={<RouteIcon />}
        title={t("route.empty.title")}
        body={t("route.empty.body")}
        action={
          <Link to="/plan" search={{ step: 1 }} className={buttonVariants({ size: "touch" })}>
            {t("explore.plan")}
          </Link>
        }
      />
    </Page>
  );
}
