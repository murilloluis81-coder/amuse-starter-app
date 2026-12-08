import { createFileRoute, Link } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useScanResolver } from "@/components/amuse/scan-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";

/**
 * Scanner hand-off: the artwork scanner opens /scan?artworkId=<id> (the database artwork_id).
 * The app resolves it inside the active visit and opens that guide page, keeping the
 * visitor's place. Without an active visit it explains what to do.
 */
export const Route = createFileRoute("/scan")({
  validateSearch: (s: Record<string, unknown>): { artworkId?: string } =>
    typeof s["artworkId"] === "string" ? { artworkId: s["artworkId"] } : {},
  head: () => ({ meta: [{ title: "Scan — amuse" }] }),
  component: () => (
    <HydrationGate>
      <ScanEntry />
    </HydrationGate>
  ),
});

function ScanEntry() {
  const { artworkId } = Route.useSearch();
  const { t } = useT();
  const resolve = useScanResolver();
  const [failed, setFailed] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (!artworkId || !resolve(artworkId)) setFailed(true);
  }, [artworkId, resolve]);

  if (!failed) return null;
  return (
    <Page>
      <StateMessage
        icon={<ScanLine />}
        title={t("scan.failedTitle")}
        body={t("scan.failedBody")}
        action={
          <Link to="/visit" className={buttonVariants({ size: "touch" })}>
            {t("nav.visit")}
          </Link>
        }
      />
    </Page>
  );
}
