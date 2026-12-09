import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { resolvePlace, searchCatalogue, type ManualMuseum } from "@/data/museum-places";
import { COUNTRIES, countryName } from "@/data/world/countries";
import { MUSEUM_CATEGORIES, type MuseumCategory, type MuseumPlace } from "@/domain/museum-map";
import { cn } from "@/lib/utils";
import { useDemo, type LoggedVisit } from "@/state/demo-store";

import { useMapCopy } from "./copy";

const today = () => new Date().toISOString().slice(0, 10);
const newSubmission = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `s${Date.now()}${Math.random()}`;

const field = "h-11 w-full rounded-[8px] border border-control-line bg-surface px-3 text-[16px]";

export function LogVisitDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: LoggedVisit | null }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        {open && <LogVisitForm key={editing?.id ?? "new"} editing={editing} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function LogVisitForm({ editing, onDone }: { editing: LoggedVisit | null; onDone: () => void }) {
  const { m, cat, lang } = useMapCopy();
  const { logVisit, updateLoggedVisit, publishLoggedVisit, state } = useDemo();
  const [submissionId] = useState(newSubmission);
  const initialPlace = editing ? resolvePlace(editing, lang) : null;
  const [picked, setPicked] = useState<MuseumPlace | null>(editing?.collectionId ? initialPlace : null);
  const [manualMode, setManualMode] = useState(Boolean(editing?.manual));
  const [manual, setManual] = useState<ManualMuseum>(editing?.manual ?? { name: "", city: "", countryCode: "", category: "art" });
  const [query, setQuery] = useState("");
  const [date, setDate] = useState(editing?.visitedOn ?? "");
  const [rating, setRating] = useState<number | null>(editing?.rating ?? null);
  const [note, setNote] = useState(editing?.note ?? "");
  const [share, setShare] = useState(editing?.shared ?? false);
  const existingPost = editing?.postId ? state.posts[editing.postId] : undefined;
  const [caption, setCaption] = useState(existingPost?.caption ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [publishFailed, setPublishFailed] = useState(false);

  const results = useMemo(() => searchCatalogue(query, lang), [query, lang]);
  const countryOptions = useMemo(
    () => COUNTRIES.map((c) => ({ code: c.code, name: countryName(c.code, lang) })).sort((a, b) => a.name.localeCompare(b.name, lang)),
    [lang],
  );
  const manualValid = manual.name.trim() && manual.city.trim() && manual.countryCode;
  const place: MuseumPlace | null = manualMode ? (manualValid ? resolvePlace({ collectionId: null, manual }, lang) : null) : picked;

  const publish = async (id: string) => {
    try {
      await publishLoggedVisit(id, { title: place?.name ?? "", caption: caption.trim() });
      onDone();
    } catch {
      setPublishFailed(true);
    }
  };

  const submit = async () => {
    if (busy) return;
    setError(null);
    if (!place) return setError(m("needMuseum"));
    if (date && date > today()) return setError(m("futureDate"));
    setBusy(true);
    const input = {
      collectionId: place.collectionId,
      manual: place.collectionId ? null : manual,
      visitedOn: date || null,
      rating,
      note,
      shared: editing ? share && editing.shared : false,
    };
    try {
      const id = savedId ?? (editing ? (await updateLoggedVisit(editing.id, input), editing.id) : await logVisit(submissionId, input));
      setSavedId(id);
      if (share) await publish(id);
      else onDone();
    } catch {
      setError(m("savedPrivately"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-6"
    >
      <div>
        <DialogTitle className="text-[22px]">{editing ? m("formEdit") : m("formTitle")}</DialogTitle>
        <DialogDescription className="mt-1 text-[13px] text-ink-muted">{m("demoNote")}</DialogDescription>
      </div>

      <fieldset>
        <legend className="text-[15px] font-bold">{m("museum")}</legend>
        {!manualMode && picked ? (
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[8px] bg-cobalt-soft p-3">
            <span className="min-w-0">
              <span className="block truncate font-bold">{picked.name}</span>
              <span className="text-[13px] text-ink-muted">{picked.city}, {countryName(picked.countryCode, lang)} · {cat(picked.category)}</span>
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setPicked(null)}>{m("change")}</Button>
          </div>
        ) : !manualMode ? (
          <>
            <label className="mt-2 flex items-center gap-2 rounded-[8px] border border-control-line px-3">
              <Search aria-hidden className="size-4 text-ink-muted" />
              <span className="sr-only">{m("searchPh")}</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={m("searchPh")} className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-hidden" />
            </label>
            {query.trim().length >= 2 && (
              <ul className="mt-1 max-h-56 overflow-y-auto border-b border-line">
                {results.length === 0 && <li className="py-3 text-[14px] text-ink-muted">{m("noMatch")}</li>}
                {results.map((r) => (
                  <li key={r.key}>
                    <button type="button" onClick={() => setPicked(r)} className="w-full border-t border-line py-2.5 text-left hover:text-cobalt">
                      <span className="block font-bold">{r.name}</span>
                      <span className="text-[13px] text-ink-muted">{r.city}, {countryName(r.countryCode, lang)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button type="button" variant="link" className="mt-1 h-11 px-0" onClick={() => { setManualMode(true); setManual((x) => ({ ...x, name: query })); }}>
              {m("addManual")}
            </Button>
          </>
        ) : (
          <div className="mt-2 space-y-3">
            <label className="block text-[14px]">{m("name")}<input value={manual.name} onChange={(e) => setManual({ ...manual, name: e.target.value })} className={cn(field, "mt-1")} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[14px]">{m("city")}<input value={manual.city} onChange={(e) => setManual({ ...manual, city: e.target.value })} className={cn(field, "mt-1")} /></label>
              <label className="block text-[14px]">{m("country")}
                <select value={manual.countryCode} onChange={(e) => setManual({ ...manual, countryCode: e.target.value })} className={cn(field, "mt-1")}>
                  <option value="">—</option>
                  {countryOptions.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-[14px]">{m("category")}
              <select value={manual.category} onChange={(e) => setManual({ ...manual, category: e.target.value as MuseumCategory })} className={cn(field, "mt-1")}>
                {MUSEUM_CATEGORIES.map((c) => <option key={c} value={c}>{cat(c)}</option>)}
              </select>
            </label>
            <Button type="button" variant="link" className="h-11 px-0" onClick={() => setManualMode(false)}>{m("useCatalogue")}</Button>
          </div>
        )}
      </fieldset>

      <label className="block">
        <span className="text-[15px] font-bold">{m("date")}</span>
        <input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} className={cn(field, "mt-2")} />
        <span className="mt-1 block text-[13px] text-ink-muted">{m("dateHint")}</span>
      </label>

      <fieldset>
        <legend className="text-[15px] font-bold">{m("rating")}</legend>
        <div className="mt-2 grid grid-cols-5 gap-2" role="radiogroup">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={m("outOf10", { s: n })}
              onClick={() => setRating(n)}
              className={cn(
                "h-11 rounded-[8px] border text-[16px] font-bold outline-hidden focus-visible:ring-2 focus-visible:ring-ink",
                rating === n ? "border-cobalt bg-cobalt text-surface" : "border-control-line hover:border-cobalt",
              )}
            >
              {n}
            </button>
          ))}
        </div>
        <Button type="button" variant="link" className="mt-1 h-11 px-0" aria-pressed={rating === null} onClick={() => setRating(null)}>
          {rating === null && <Check aria-hidden />} {m("skipRating")}
        </Button>
      </fieldset>

      <label className="block">
        <span className="text-[15px] font-bold">{m("note")}</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-2 w-full rounded-[8px] border border-control-line p-3 text-[16px]" />
        <span className="mt-1 block text-[13px] text-ink-muted">{m("noteHint")}</span>
      </label>

      <div>
        <label className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-bold">{m("share")}</span>
          <Switch checked={share} onCheckedChange={setShare} aria-label={m("share")} />
        </label>
        {share && (
          <div className="mt-3 space-y-3">
            <label className="block text-[14px]">{m("caption")}
              <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={2} className="mt-1 w-full rounded-[8px] border border-control-line p-3 text-[16px]" />
            </label>
            {note.trim() && (
              <Button type="button" variant="outline" size="sm" onClick={() => setCaption(note)}>{m("useNote")}</Button>
            )}
            <div className="rounded-[12px] border border-line p-4" aria-label={m("preview")}>
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink-muted">{m("preview")}</p>
              <p className="mt-1 text-[17px] font-bold">{place?.name ?? "—"}</p>
              {rating !== null && <p className="text-[14px] text-cobalt">{m("outOf10", { s: rating })}</p>}
              {caption.trim() && <p className="mt-1 text-[15px]">{caption}</p>}
            </div>
          </div>
        )}
      </div>

      {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
      {publishFailed ? (
        <div role="alert" className="space-y-3 rounded-[8px] border border-line p-3">
          <p className="text-[14px]">{m("savedPrivately")}</p>
          <div className="flex gap-2">
            <Button type="button" onClick={() => { setPublishFailed(false); if (savedId) void publish(savedId); }}>{m("retry")}</Button>
            <Button type="button" variant="ghost" onClick={onDone}>{m("close")}</Button>
          </div>
        </div>
      ) : (
        <Button type="submit" size="touch" className="w-full" disabled={busy}>
          {busy ? m("saving") : share ? m("saveShare") : editing ? m("saveChanges") : m("save")}
        </Button>
      )}
    </form>
  );
}
