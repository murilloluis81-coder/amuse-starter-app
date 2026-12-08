import { Pause, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Lang } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const prefs = lang === "es" ? ["es-ES", "es"] : ["en-GB", "en-US", "en"];
  for (const p of prefs) {
    const v = voices.find((x) => x.lang.toLowerCase().startsWith(p.toLowerCase()));
    if (v) return v;
  }
  return undefined;
}

/**
 * Audio narration with the browser's own speech (free, no network). Reads the given text in the
 * app's language; hidden where speech isn't supported. Stops when the page changes.
 */
export function ListenButton({ text, className }: { text: string; className?: string }) {
  const { t, lang } = useT();
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const utter = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setCanSpeak(supported());
    return () => {
      if (supported()) window.speechSynthesis.cancel();
    };
  }, []);

  // A language switch or new text cancels the current narration.
  useEffect(() => {
    if (supported()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [lang, text]);

  if (!canSpeak) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "es" ? "es-ES" : "en-GB";
    const voice = pickVoice(lang);
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    utter.current = u;
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className={cn(
        "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[6px] px-3 text-[12px] font-medium",
        speaking ? "text-cobalt" : "text-ink",
        className,
      )}
    >
      {speaking ? (
        <Pause aria-hidden className="size-5" />
      ) : (
        <Volume2 aria-hidden className="size-5" />
      )}
      {speaking ? t("visit.stopListening") : t("visit.listen")}
    </button>
  );
}
