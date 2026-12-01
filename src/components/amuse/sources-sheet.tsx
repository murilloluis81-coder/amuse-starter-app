import { FileText } from "lucide-react";
import type { ReactNode } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";

/** Sources open in a panel so the reading flow stays uninterrupted. Never fabricates links. */
export function SourcesSheet({ sourceIds, trigger }: { sourceIds: string[]; trigger: ReactNode }) {
  const { t, loc } = useT();
  const docs = catalogueService.getSources(sourceIds);
  const anyDemo = docs.some((d) => d.demo);

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[80dvh] max-w-2xl rounded-t-2xl bg-surface"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-serif text-2xl font-medium">{t("sources.title")}</SheetTitle>
          {anyDemo && <SheetDescription>{t("sources.sample")}</SheetDescription>}
        </SheetHeader>
        {docs.length === 0 ? (
          <p className="mt-4 text-ink-muted">{t("sources.empty")}</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {docs.map((d) => (
              <li key={d.id} className="flex gap-3 rounded-[10px] border border-line p-4">
                <FileText aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-muted" />
                <div className="min-w-0">
                  <p className="font-medium">{loc(d.title)}</p>
                  <p className="text-sm text-ink-muted">
                    {loc(d.institution)} · {d.kind === "synthetic" ? t("sources.kind") : d.id}
                  </p>
                  {d.url ? (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-cobalt underline"
                    >
                      {d.url}
                    </a>
                  ) : (
                    <p className="text-sm text-ink-muted">{t("sources.noLink")}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
  );
}
