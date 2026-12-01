import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Loader2, Lock, SearchX } from "lucide-react";
import { useState } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DemoBadge } from "@/components/amuse/app-shell";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import type { StopStatus, Visit } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/visits/$visitId")({
  head: () => ({
    meta: [
      { title: "Visit summary — amuse" },
      {
        name: "description",
        content: "Visited works, private reflection and share preview (design preview).",
      },
    ],
  }),
  component: () => (
    <HydrationGate>
      <VisitPage />
    </HydrationGate>
  ),
});

function VisitPage() {
  const { visitId } = Route.useParams();
  const { t, loc, lang } = useT();
  const { state } = useDemo();
  const visit = state.visits[visitId];

  if (!visit) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("visit.notFound")}
          action={
            <Link
              to="/journal"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {t("nav.journal")}
            </Link>
          }
        />
      </Page>
    );
  }

  const collection = catalogueService.getCollection(visit.collectionId);
  const date = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(visit.finishedAt));
  const groups: { status: StopStatus; label: string }[] = [
    { status: "visited", label: t("visit.visited") },
    { status: "skipped", label: t("visit.skipped") },
    { status: "planned", label: t("visit.notReached") },
  ];

  return (
    <Page className="max-w-3xl">
      <Link
        to="/journal"
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("nav.journal")}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <span>{visit.sample ? t("journal.sampleVisit") : date}</span>
        <DemoBadge />
      </div>
      <h1 className="mt-2 text-[32px] leading-[38px] md:text-[44px] md:leading-[50px]">
        {t("visit.title")}
      </h1>
      <p className="mt-1 text-[17px] text-ink-muted">{collection ? loc(collection.title) : ""}</p>

      <div className="mt-8 space-y-8">
        {groups.map((g) => {
          const items = visit.stops.filter((s) => s.status === g.status);
          return (
            <section key={g.status} aria-labelledby={`g-${g.status}`}>
              <h2 id={`g-${g.status}`} className="text-[20px] leading-[26px]">
                {g.label} · {items.length}
              </h2>
              {items.length === 0 ? (
                <p className="mt-2 text-ink-muted">{t("visit.none")}</p>
              ) : (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {items.map((s) => {
                    const art = catalogueService.getArtwork(s.artworkId);
                    if (!art) return null;
                    return (
                      <li key={s.artworkId}>
                        <ArtworkImage
                          artwork={art}
                          size="thumb"
                          className={`aspect-square rounded-[10px] ${g.status !== "visited" ? "opacity-60" : ""}`}
                        />
                        <p className="mt-1.5 text-sm leading-5">{loc(art.title)}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <Reflection visit={visit} />

      <div className="mt-8">
        <SharePreview visit={visit} />
      </div>
    </Page>
  );
}

function Reflection({ visit }: { visit: Visit }) {
  const { t } = useT();
  const { setReflection } = useDemo();
  const [text, setText] = useState(visit.reflection);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  async function save() {
    setStatus("saving");
    try {
      await setReflection(visit.id, text);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section
      className="mt-10 rounded-2xl border border-line bg-surface p-5"
      aria-labelledby="reflection-title"
    >
      <h2 id="reflection-title" className="flex items-center gap-2 text-[20px] leading-[26px]">
        <Lock aria-hidden className="size-4 text-ink-muted" /> {t("visit.reflection")}
      </h2>
      <p id="reflection-hint" className="mt-1 text-sm text-ink-muted">
        {t("visit.reflectionHint")}
      </p>
      <label htmlFor="reflection" className="sr-only">
        {t("visit.reflection")}
      </label>
      <textarea
        id="reflection"
        aria-describedby="reflection-hint"
        value={text}
        maxLength={1000}
        onChange={(e) => {
          setText(e.target.value);
          if (status !== "saving") setStatus("idle");
        }}
        rows={4}
        className="mt-3 w-full rounded-[10px] border border-control-line bg-surface p-3 text-[16px] leading-6"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          size="touch-sm"
          onClick={save}
          disabled={status === "saving" || text === visit.reflection}
        >
          {status === "saving" && <Loader2 aria-hidden className="animate-spin" />}
          {status === "failed" ? t("common.retry") : t("visit.reflectionSave")}
        </Button>
        {status === "saved" && (
          <p role="status" className="flex items-center gap-1 text-sm text-success">
            <Check aria-hidden className="size-4" /> {t("visit.reflectionSaved")}
          </p>
        )}
        {status === "failed" && (
          <p role="alert" className="text-sm text-danger">
            {t("save.failed")}
          </p>
        )}
      </div>
    </section>
  );
}

function SharePreview({ visit }: { visit: Visit }) {
  const { t, loc, lang } = useT();
  const [fields, setFields] = useState({ collection: true, works: true, date: false, note: false });
  const collection = catalogueService.getCollection(visit.collectionId);
  const visited = visit.stops.filter((s) => s.status === "visited");
  const month = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(visit.finishedAt));
  const toggles = [
    { key: "collection", label: t("share.field.collection") },
    { key: "works", label: t("share.field.works") },
    { key: "date", label: t("share.field.date") },
    { key: "note", label: t("share.field.note") },
  ] as const;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="touch">
          {t("visit.share")}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[88dvh] max-w-2xl overflow-y-auto rounded-t-2xl bg-surface"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-serif text-2xl font-medium">{t("share.title")}</SheetTitle>
          <SheetDescription>{t("share.intro")}</SheetDescription>
        </SheetHeader>
        <div className="mt-5 space-y-4">
          {toggles.map((f) => (
            <div key={f.key}>
              <label className="flex items-center justify-between gap-4 text-[15px]">
                {f.label}
                <Switch
                  checked={fields[f.key]}
                  onCheckedChange={(v) => setFields((s) => ({ ...s, [f.key]: v }))}
                />
              </label>
              {f.key === "note" && (
                <p className="mt-1 text-sm text-ink-muted">{t("share.noteOff")}</p>
              )}
            </div>
          ))}
        </div>

        <h3 className="mt-6 font-sans text-sm font-semibold text-ink-muted">
          {t("share.preview")}
        </h3>
        <div className="mt-2 rounded-2xl border border-line bg-canvas p-5">
          <img src="/brand/amuse-logo.png" alt="amuse" className="h-5 w-auto" />
          {fields.collection && collection && (
            <p className="mt-3 font-serif text-[22px] leading-7">{loc(collection.title)}</p>
          )}
          {fields.date && <p className="text-sm text-ink-muted">{month}</p>}
          {fields.works && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {visited.map((s) => {
                const art = catalogueService.getArtwork(s.artworkId);
                return art ? (
                  <li
                    key={s.artworkId}
                    className="flex items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 text-sm ring-1 ring-line"
                  >
                    <ArtworkImage artwork={art} size="thumb" className="size-7 rounded-full" />
                    {loc(art.title)}
                  </li>
                ) : null;
              })}
            </ul>
          )}
          {fields.note && visit.reflection && (
            <p className="mt-3 border-l-2 border-line pl-3 text-[15px] italic">
              {visit.reflection}
            </p>
          )}
          {!fields.collection &&
            !fields.works &&
            !fields.date &&
            !(fields.note && visit.reflection) && <p className="mt-3 text-sm text-ink-muted">—</p>}
        </div>
        <p className="mt-4 rounded-[10px] bg-frame p-3 text-sm text-ink-muted">
          {t("share.notConnected")}
        </p>
      </SheetContent>
    </Sheet>
  );
}
