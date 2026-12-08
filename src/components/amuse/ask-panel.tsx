import { Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { goalOptions, moodOptions } from "@/data/survey-config";
import { GUIDE_QUESTION_LIMIT, type GuideLink, type QAResponse } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { guideService, type Knowledge } from "@/services";
import { useDemo } from "@/state/demo-store";
import { GuideLabel } from "./explanation";
import { SourcesSheet } from "./sources-sheet";

interface Exchange {
  question: string;
  reply: QAResponse | null;
  error?: boolean;
}

interface AskPanelProps {
  artworkId: string;
  interests: string[];
  knowledge: Knowledge;
  /** Heading override, e.g. on the scanner result. */
  title?: string;
  /** Scanner questions with source-backed answers for when the live guide cannot answer. */
  prompts?: { label: string; reply: QAResponse }[];
}

/** Each artwork keeps its own open questions and follow-ups. */
export function AskPanel(props: AskPanelProps) {
  return <ArtworkConversation key={props.artworkId} {...props} />;
}

function ArtworkConversation({ artworkId, interests, knowledge, title, prompts = [] }: AskPanelProps) {
  const { t, lang } = useT();
  const { state } = useDemo();
  const [log, setLog] = useState<Exchange[]>([]);
  const [text, setText] = useState("");
  const busy = log.some((e) => e.reply === null && !e.error);
  const d = state.draft;
  const profile = {
    ...(d.favourite ? { favourite: d.favourite } : {}),
    ...(d.mood ? { mood: moodOptions.find((o) => o.id === d.mood)?.label.en ?? d.mood } : {}),
    ...(d.goal ? { goal: goalOptions.find((o) => o.id === d.goal)?.label.en ?? d.goal } : {}),
  };

  async function ask(question: { id: string } | { text: string }, label: string, writtenReply?: QAResponse) {
    const index = log.length;
    const history = log
      .filter((e) => e.reply?.status === "answered")
      .map((e) => ({ question: e.question, answer: e.reply!.answerText }));
    setLog((l) => [...l, { question: label, reply: null }]);
    try {
      const reply = await guideService.ask({
        artworkId,
        question,
        lang,
        interests,
        knowledge,
        history,
        profile,
      });
      const live =
        reply.mode === "model" ||
        reply.mode === "gemini" ||
        reply.mode === "web" ||
        reply.mode === "historical-context";
      const answer = writtenReply && (!live || reply.status !== "answered") ? writtenReply : reply;
      setLog((l) => l.map((e, i) => (i === index ? { ...e, reply: answer } : e)));
    } catch {
      setLog((l) => l.map((e, i) => (i === index ? { ...e, reply: writtenReply ?? null, error: !writtenReply } : e)));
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
    <section aria-labelledby="ask-title" className="border-t border-line pt-6">
      <h2 id="ask-title" className="text-[20px] leading-[1.25]">
        {title ?? t("chat.title")}
      </h2>

      <div className="mt-4 flex flex-wrap gap-2">
        {prompts.map((p) => (
          <Button
            key={p.label}
            variant="outline"
            size="touch-sm"
            className="h-auto min-h-11 whitespace-normal text-left"
            disabled={busy}
            onClick={() => void ask({ text: p.label }, p.label, p.reply)}
          >
            {p.label}
          </Button>
        ))}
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
              <p className="ml-auto w-fit max-w-[85%] rounded-[6px] bg-cobalt px-4 py-2 text-[15px] text-primary-foreground">
                {e.question}
              </p>
              {e.reply === null && !e.error && (
                <p role="status" className="flex items-center gap-2 text-sm text-ink-muted">
                  <Loader2 aria-hidden className="size-4 animate-spin" /> {t("chat.thinking")}
                </p>
              )}
              {e.error && (
                <p role="alert" className="text-sm text-danger">
                  {t("guide.error")}
                </p>
              )}
              {e.reply && (
                <div className="max-w-[92%] rounded-[6px] bg-frame px-4 py-3">
                  <p className="whitespace-pre-line text-[15px] leading-6">{e.reply.answerText}</p>
                  <GuideLabel reply={e.reply} />
                  {e.reply.webResearch && (
                    <>
                      <GuideLinks label={t("guide.webSources")} links={e.reply.webResearch.sources} />
                      <GuideLinks label={t("guide.searchSuggestions")} links={e.reply.webResearch.suggestions} />
                    </>
                  )}
                  {e.reply.sourceIds.length > 0 && (
                    <SourcesSheet
                      sourceIds={e.reply.sourceIds}
                      trigger={
                        <button
                          type="button"
                          className="mt-2 rounded-[6px] border border-control-line px-3 py-1.5 text-[13px] text-ink hover:border-ink"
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
          maxLength={GUIDE_QUESTION_LIMIT}
          className="h-11 min-w-0 flex-1 rounded-[6px] border border-control-line bg-surface px-3 text-[15px] placeholder:text-ink-muted"
        />
        <Button type="submit" size="icon-touch" aria-label={t("chat.send")} disabled={busy || !text.trim()}>
          <Send />
        </Button>
      </form>
    </section>
  );
}

function GuideLinks({ label, links }: { label: string; links: GuideLink[] }) {
  if (!links.length) return null;
  return (
    <div className="mt-3 text-sm">
      <p className="font-medium">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-2" aria-label={label}>
        {links.map(({ title, url }) => (
          <li key={url} className="max-w-full">
            <a className="inline-block break-words underline" href={url} target="_blank" rel="noreferrer">
              {title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
