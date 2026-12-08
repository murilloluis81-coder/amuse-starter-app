import { useNavigate } from "@tanstack/react-router";
import { ScanLine, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { viewingMinutes } from "@/domain/route";
import { useT } from "@/i18n/use-t";
import { normalize } from "@/lib/text";
import { cn } from "@/lib/utils";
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

  return (artworkId: string, routeId = state.activeRouteId ?? undefined) => {
    const art = catalogueService.getArtwork(artworkId);
    const plan = routeId ? state.routes[routeId] : undefined;
    if (!art) {
      toast(t("scan.unknown"));
      return false;
    }
    if (!plan) {
      toast(t("scan.noVisit"));
      return false;
    }
    let index = plan.stops.findIndex((s) => s.artworkId === artworkId);
    if (index < 0) {
      if (
        catalogueService.getCollection(art.collectionId)?.id !==
        catalogueService.getCollection(plan.collectionId)?.id
      ) {
        toast(t("scan.otherMuseum"));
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

export function ScanSheet({
  collectionId,
  className,
}: {
  collectionId: string;
  className?: string;
}) {
  const { t, loc } = useT();
  const resolve = useScanResolver();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = normalize(query);
  const works = catalogueService
    .listArtworks(collectionId)
    .filter((a) => a.displayStatus !== "unavailable" && !a.catalogueOnly)
    .filter((a) => !q || normalize(`${a.title.en} ${a.creator ?? ""}`).includes(q))
    .slice(0, 30);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[6px] px-3 text-[12px] font-medium text-ink",
            className,
          )}
        >
          <ScanLine aria-hidden className="size-5" />
          {t("visit.scan")}
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[85dvh] max-w-xl overflow-y-auto rounded-t-[16px] bg-surface"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl font-bold">{t("scan.title")}</SheetTitle>
          <SheetDescription>{t("scan.intro")}</SheetDescription>
        </SheetHeader>
        <div className="relative mt-5">
          <label htmlFor="scan-search" className="sr-only">
            {t("scan.search")}
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="scan-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("scan.search")}
            className="h-12 w-full rounded-[6px] border border-control-line bg-canvas pl-10 pr-3 text-[16px]"
          />
        </div>
        <ul className="mt-3">
          {works.map((a) => (
            <li key={a.id} className="border-b border-line">
              <button
                type="button"
                className="w-full py-3 text-left"
                onClick={() => {
                  if (resolve(a.id)) setOpen(false);
                }}
              >
                <span className="block text-[16px] font-bold leading-[1.3]">{loc(a.title)}</span>
                <span className="block text-[13px] text-ink-muted">
                  {[a.creator, a.roomLabel ? `${t("stop.room")} ${a.roomLabel}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
