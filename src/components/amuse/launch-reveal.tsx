import { useEffect, useState } from "react";

import { useT } from "@/i18n/use-t";

const KEY = "amuse.launchRevealSeen";

/**
 * Once-per-session painted logo reveal: a brush uncovers the wordmark, the "a" settles
 * faint, then Home shows. Only when the session starts on Home; direct links and reduced
 * motion skip it.
 */
export function LaunchReveal() {
  const { t } = useT();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* storage blocked: skip the intro */
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!seen && !reduce && window.location.pathname === "/") setShow(true);
  }, []);

  if (!show) return null;
  return (
    <div
      data-testid="launch-reveal"
      className="launch-reveal fixed inset-0 z-[60] grid place-items-center bg-canvas"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setShow(false);
      }}
    >
      <div className="relative w-[240px] md:w-[320px]">
        <img
          src="/brand/amuse-logo.png"
          alt="amuse"
          width={800}
          height={211}
          className="logo-brush h-auto w-full"
        />
        {/* Leaves the leading "a" faint once "muse" is painted in. */}
        <span aria-hidden className="logo-fade-a absolute inset-y-0 left-0 w-[22%] bg-canvas" />
      </div>
      <button
        type="button"
        onClick={() => setShow(false)}
        className="absolute bottom-[calc(2rem_+_env(safe-area-inset-bottom))] min-h-11 px-4 text-[15px] text-ink-muted underline underline-offset-4"
      >
        {t("reveal.skip")}
      </button>
    </div>
  );
}
