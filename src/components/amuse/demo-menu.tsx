import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { DEMO_COLLECTION_ID } from "@/data/demo/collection";
import { useT } from "@/i18n/use-t";
import { useDemo } from "@/state/demo-store";

/** Review-only controls for exposing states (docs/DESIGN.md §8). Not product UI. */
export function DemoMenu({ trigger }: { trigger: ReactNode }) {
  const { t } = useT();
  const { state, reset, loadSampleJourney, setFlag, setDraft, setShowSampleFeed } = useDemo();
  const navigate = useNavigate();

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="right" className="w-[88vw] max-w-sm bg-surface">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold">{t("demo.menu")}</SheetTitle>
          <SheetDescription>{t("demo.menuIntro")}</SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          <label className="flex items-center justify-between gap-4 text-[15px]">
            {t("demo.imageMissing")}
            <Switch
              checked={state.flags.imageMissing}
              onCheckedChange={(v) => setFlag("imageMissing", v)}
            />
          </label>
          <label className="flex items-center justify-between gap-4 text-[15px]">
            {t("demo.saveFailure")}
            <Switch
              checked={state.flags.saveFailure}
              onCheckedChange={(v) => setFlag("saveFailure", v)}
            />
          </label>
          <label className="flex items-center justify-between gap-4 text-[15px]">
            {t("demo.sampleFeed")}
            <Switch checked={state.showSampleFeed} onCheckedChange={setShowSampleFeed} />
          </label>
          <div className="space-y-2 border-t border-line pt-5">
            <Button
              variant="outline"
              size="touch-sm"
              className="w-full justify-start"
              onClick={() => {
                setDraft({ minutes: 5, branch: "known", venueId: DEMO_COLLECTION_ID });
                navigate({ to: "/plan", search: { branch: "known", step: "review" } });
              }}
            >
              {t("demo.showNoFit")}
            </Button>
            <Button
              variant="outline"
              size="touch-sm"
              className="w-full justify-start"
              onClick={() => navigate({ to: "/shared/$token", params: { token: "demo-revoked" } })}
            >
              {t("demo.showShared")}
            </Button>
            <Button
              variant="outline"
              size="touch-sm"
              className="w-full justify-start"
              onClick={() => {
                loadSampleJourney();
                toast(t("demo.sampleLoaded"));
              }}
            >
              {t("demo.loadSample")}
            </Button>
            <Button
              variant="outline"
              size="touch-sm"
              className="w-full justify-start text-danger"
              onClick={() => {
                reset();
                toast(t("demo.resetDone"));
                navigate({ to: "/" });
              }}
            >
              {t("demo.reset")}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
