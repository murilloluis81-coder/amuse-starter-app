import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/i18n/use-t";
import { TAB_PATHS, type TabPath } from "@/lib/tab-swipe";

const STEP: Record<TabPath, { title: "nav.discover" | "nav.feed" | "nav.plan" | "nav.friends" | "nav.profile"; body: "tour.discover" | "tour.feed" | "tour.plan" | "tour.friends" | "tour.profile" }> = {
  "/": { title: "nav.discover", body: "tour.discover" },
  "/feed": { title: "nav.feed", body: "tour.feed" },
  "/plan": { title: "nav.plan", body: "tour.plan" },
  "/friends": { title: "nav.friends", body: "tour.friends" },
  "/profile": { title: "nav.profile", body: "tour.profile" },
};

/** Skippable walkthrough in tab order. Read-only: never touches survey or visit state. */
export function Tour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const [i, setI] = useState(0);
  const path = TAB_PATHS[i] ?? "/";
  const step = STEP[path];
  const last = i === TAB_PATHS.length - 1;
  const close = () => {
    setI(0);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent aria-label={t("tour.label")} className="max-w-sm">
        <p className="text-[13px] text-ink-muted">
          {t("tour.step", { n: i + 1, total: TAB_PATHS.length })}
        </p>
        <DialogTitle className="text-[24px] leading-[1.2]">{t(step.title)}</DialogTitle>
        <DialogDescription className="text-[16px] text-ink">{t(step.body)}</DialogDescription>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Button variant="link" className="h-11 px-0" onClick={close}>
            {t("tour.skip")}
          </Button>
          <div className="flex gap-2">
            {i > 0 && (
              <Button variant="outline" size="touch-sm" onClick={() => setI(i - 1)}>
                {t("tour.back")}
              </Button>
            )}
            <Button
              size="touch-sm"
              className="bg-ink text-canvas hover:bg-ink/90"
              onClick={() => (last ? close() : setI(i + 1))}
            >
              {last ? t("tour.done") : t("tour.next")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
