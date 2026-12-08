import { Headphones, Pause, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { AudioguideTrack } from "@/data/madrid/audioguides";
import type { Lang } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { scanCopy } from "./copy";

type Playback = "idle" | "playing" | "paused" | "unavailable";

export function ScanAudio({
  paragraphs,
  language,
  rate,
  recording,
}: {
  paragraphs: string[];
  language: Lang;
  rate: number;
  recording?: AudioguideTrack;
}) {
  const { lang } = useT();
  const copy = scanCopy[lang];
  const [playback, setPlayback] = useState<Playback>("idle");
  const player = useRef<HTMLAudioElement>(null);
  const session = useRef(0);
  // Keep the active utterance alive on engines that otherwise collect it early.
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const text = paragraphs.join(" ");
  const seconds = recording
    ? Math.round(recording.seconds / rate)
    : Math.max(5, Math.round((text.trim().split(/\s+/).length * 60) / (125 * rate) / 5) * 5);
  const duration =
    seconds >= 60 ? `${Math.round(seconds / 60)} ${copy.minutes}` : `${seconds} ${copy.seconds}`;

  useEffect(() => {
    const audio = player.current;
    return () => {
      if (audio && !audio.paused) audio.pause();
    };
  }, [recording?.url]);

  useEffect(
    () => () => {
      session.current += 1;
      if (current.current) window.speechSynthesis?.cancel();
      current.current = null;
    },
    [text, language, rate],
  );

  function stop() {
    if (player.current) {
      player.current.pause();
      player.current.currentTime = 0;
      setPlayback("idle");
      return;
    }
    session.current += 1;
    current.current = null;
    window.speechSynthesis?.cancel();
    setPlayback("idle");
  }

  function play() {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
      setPlayback("unavailable");
      return;
    }
    const token = ++session.current;
    synth.cancel();
    const segments = paragraphs
      .flatMap(
        (paragraph) =>
          paragraph.match(/[^.!?]+(?:[.!?]+|$)/g)?.map((segment) => segment.trim()) ?? [paragraph],
      )
      .filter(Boolean);
    const speechLang = language === "es" ? "es-ES" : "en-GB";
    const voices = synth.getVoices();
    const voice =
      voices.find((candidate) => candidate.localService && candidate.lang === speechLang) ??
      voices.find((candidate) => candidate.lang === speechLang);
    function speakNext(index: number) {
      if (token !== session.current) return;
      const segment = segments[index];
      if (!segment) {
        current.current = null;
        setPlayback("idle");
        return;
      }
      const utterance = new SpeechSynthesisUtterance(segment);
      utterance.lang = speechLang;
      utterance.rate = rate;
      if (voice) utterance.voice = voice;
      current.current = utterance;
      utterance.onend = () => speakNext(index + 1);
      utterance.onerror = () => {
        if (token !== session.current) return;
        current.current = null;
        setPlayback("unavailable");
      };
      synth.speak(utterance);
    }
    setPlayback("playing");
    speakNext(0);
  }

  function toggle() {
    const audio = player.current;
    if (audio) {
      if (!audio.paused) {
        audio.pause();
      } else {
        audio.playbackRate = rate;
        void audio.play().catch(() => {
          if (player.current === audio) setPlayback("unavailable");
        });
      }
      return;
    }
    if (playback === "playing") {
      window.speechSynthesis.pause();
      setPlayback("paused");
    } else if (playback === "paused") {
      window.speechSynthesis.resume();
      setPlayback("playing");
    } else {
      play();
    }
  }

  const active = playback === "playing" || playback === "paused";
  return (
    <section aria-label={copy.audio} className="rounded-xl border border-line bg-surface px-4 py-4">
      {recording && (
        <audio
          ref={player}
          preload="none"
          src={recording.url}
          onPlaying={() => setPlayback("playing")}
          onPause={(event) => {
            const audio = event.currentTarget;
            setPlayback(audio.ended || audio.currentTime === 0 ? "idle" : "paused");
          }}
          onEnded={() => setPlayback("idle")}
          onError={() => setPlayback("unavailable")}
        />
      )}
      <div className="flex items-center gap-3">
        <Button
          aria-label={
            playback === "playing" ? copy.pause : playback === "paused" ? copy.resume : copy.listen
          }
          onClick={toggle}
          className="size-12 shrink-0 rounded-full bg-cobalt p-0 text-white"
        >
          {playback === "playing" ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold">{copy.listen}</h2>
          <p className="text-sm text-ink-muted">
            {copy.audio} · {duration}
          </p>
        </div>
        {active ? (
          <Button aria-label={copy.stop} size="icon-touch" variant="ghost" onClick={stop}>
            <Square aria-hidden />
          </Button>
        ) : (
          <Headphones aria-hidden className="mr-1 size-5 shrink-0 text-ink-muted" />
        )}
      </div>
      {playback === "unavailable" && (
        <p role="status" className="mt-3 text-sm text-ink-muted">
          {copy.speechUnavailable}
        </p>
      )}
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer py-1 font-medium text-cobalt">
          {copy.transcript}
        </summary>
        <div className="mt-2 space-y-3 leading-relaxed" lang={language}>
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </details>
    </section>
  );
}
