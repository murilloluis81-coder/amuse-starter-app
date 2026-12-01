import { Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import type { QAResponse } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService, guideService } from "@/services";
import { SourcesSheet } from "./sources-sheet";

interface Exchange {
  question: string;
  reply: QAResponse | null;
  error?: boolean;
}

/** Q&A anchored to the current artwork. Phase 0 replies are canned and labelled. */
export function AskPanel({ artworkId, interests }: { artworkId: string; interests: string[] }) {
  const { t, loc, lang } = useT();
  const [log, setLog] = useState<Exchange[]>([]);
  const [text, setText] = useState("");
  const busy = log.some((e) => e.reply === null && !e.error);
  const artwork = catalogueService.getArtwork(artworkId);

  async function ask(question: { id: string } | { text: string }, label: string) {
    const index = log.length;
    setLog((l) => [...l, { question: label, reply: null }]);
    try {
      const reply = await guideService.ask({ artworkId, question, lang, interests });
      setLog((l) => l.map((e, i) => (i === index ? { ...e, reply } : e)));
    } catch {
      setLog((l) => l.map((e, i) => (i === index ? { ...e, error: true } : e)));
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setText("");
    void ask({ text: q }, q);
  }

  return (
    <section aria-labelledby="ask-title" className="rounded-2xl border border-line bg-surface p-5">
      <h2 id="ask-title" className="text-[20px] leading-[26px]">
        {t("chat.title")}
      </h2>
      {artwork && <p className="mt-1 text-sm text-ink-muted">{loc(artwork.title)}</p>}
      <p className="mt-2 text-sm text-ink-muted">{t("chat.intro")}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {guideService.suggestedQuestions(lang).map((q) => (
          <Button
            key={q.id}
            variant="outline"
            size="touch-sm"
            className="h-auto min-h-11 whitespace-normal text-left"
            disabled={busy}
            onClick={() => void ask({ id: q.id }, q.label)}
          >
            {q.label}
          </Button>
        ))}
      </div>

      {log.length > 0 && (
        <ol className="mt-5 space-y-4" aria-live="polite">
          {log.map((e, i) => (
            <li key={i} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-cobalt px-4 py-2 text-[15px] text-primary-foreground">
                {e.question}
              </p>
              {e.reply === null && !e.error && (
                <p role="status" className="flex items-center gap-2 text-sm text-ink-muted">
                  <Loader2 aria-hidden className="size-4 animate-spin" /> {t("chat.thinking")}
                </p>
              )}
              {e.error && (
                <p role="alert" className="text-sm text-danger">
                  {t("plan.error.generic")}
                </p>
              )}
              {e.reply && (
                <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-frame px-4 py-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
                    {e.reply.status === "insufficient-evidence"
                      ? t("chat.limited")
                      : t("chat.sample")}
                  </p>
                  <p className="text-[15px] leading-6">{e.reply.answerText}</p>
                  {e.reply.sourceIds.length > 0 && (
                    <SourcesSheet
                      sourceIds={e.reply.sourceIds}
                      trigger={
                        <button
                          type="button"
                          className="mt-2 rounded-full border border-control-line px-3 py-1 text-xs text-ink hover:border-ink"
                        >
                          {t("stop.sources")} · {e.reply.sourceIds.length}
                        </button>
                      }
                    />
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={submit} className="mt-5 flex gap-2">
        <label htmlFor="ask-input" className="sr-only">
          {t("chat.placeholder")}
        </label>
        <input
          id="ask-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("chat.placeholder")}
          maxLength={300}
          className="h-11 min-w-0 flex-1 rounded-[10px] border border-control-line bg-surface px-3 text-[15px] placeholder:text-ink-muted"
        />
        <Button
          type="submit"
          size="icon-touch"
          aria-label={t("chat.send")}
          disabled={busy || !text.trim()}
        >
          <Send />
        </Button>
      </form>
    </section>
  );
}
