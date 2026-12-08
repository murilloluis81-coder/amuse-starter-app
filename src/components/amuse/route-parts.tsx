import { useNavigate } from "@tanstack/react-router";
import { Check, Loader2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { interestOptions } from "@/data/quiz-config";
import type { RoutePlan, RouteStop } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { useDemo } from "@/state/demo-store";

/** Specific, honest selection reason (never "perfect for you"). */
export function useWhyLine() {
  const { t, loc } = useT();
  return (stop: RouteStop, plan: RoutePlan) => {
    // A personal reason (favourite artist, mood, goal) beats a generic theme match.
    if (stop.reason) return stop.reason;
    if (stop.matchedThemes.length) {
      const names = stop.matchedThemes
        .map((id) => interestOptions.find((o) => o.id === id))
        .filter((o) => o !== undefined)
        .map((o) => loc(o.label).toLowerCase());
      return t("visit.matched", { themes: names.join(", ") });
    }
    return plan.selection === "sample-plan" ? t("visit.whySample") : t("visit.whyTimeOnly");
  };
}

export function FinishVisitDialog({ routeId, trigger }: { routeId: string; trigger: ReactNode }) {
  const { t } = useT();
  const { finishRoute } = useDemo();
  const navigate = useNavigate();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="bg-surface">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold">{t("finish.title")}</AlertDialogTitle>
          <AlertDialogDescription>{t("finish.body")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">{t("common.back")}</AlertDialogCancel>
          <AlertDialogAction
            className="h-11"
            onClick={() => {
              const visitId = finishRoute(routeId);
              void navigate({ to: "/visits/$visitId", params: { visitId } });
            }}
          >
            {t("finish.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Save flow with simulated sign-in: no email or password is ever requested. */
export function SaveRouteSheet({ routeId }: { routeId: string }) {
  const { t } = useT();
  const { state, saveRoute } = useDemo();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "failed">("idle");
  const saved = state.savedRouteIds.includes(routeId);

  if (saved) {
    return (
      <p role="status" className="flex min-h-12 items-center gap-2 text-[15px] text-success">
        <Check aria-hidden className="size-4" /> {t("visit.saved")}
      </p>
    );
  }

  async function save() {
    setStatus("saving");
    try {
      await saveRoute(routeId);
      setStatus("idle");
      setOpen(false);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setStatus("idle");
      }}
    >
      <SheetTrigger asChild>
        <Button variant="outline" size="touch">
          {t("visit.save")}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-[16px] bg-surface">
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl font-bold">{t("save.title")}</SheetTitle>
          <SheetDescription>{t("save.body")}</SheetDescription>
        </SheetHeader>
        {status === "failed" && (
          <p role="alert" className="mt-4 rounded-[6px] bg-danger/10 p-3 text-[15px] text-danger">
            {t("save.failed")}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2">
          <Button size="touch" onClick={save} disabled={status === "saving"}>
            {status === "saving" && <Loader2 aria-hidden className="animate-spin" />}
            {status === "failed" ? t("common.retry") : t("save.simulate")}
          </Button>
          <Button variant="ghost" size="touch" onClick={() => setOpen(false)}>
            {t("save.guest")}
          </Button>
          <p className="text-center text-sm text-ink-muted">{t("save.demoProfile")}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
