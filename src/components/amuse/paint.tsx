import { useEffect, useRef, useState, type ReactNode } from "react";

import { TAB_PATHS, type TabPath } from "@/lib/tab-swipe";

/** Paint pairs per tab; decorative only. */
export const TAB_PAINT: Record<TabPath, [string, string]> = {
  "/feed": ["#2b4bd8", "#f0a33a"],
  "/": ["#1f3fc9", "#f26b5b"],
  "/plan": ["#c8237a", "#e8b23a"],
  "/friends": ["#1f8a70", "#f26b5b"],
  "/profile": ["#6b3fc9", "#e8b23a"],
};

export function wipeDirection(from: TabPath, to: TabPath): 1 | -1 {
  return TAB_PATHS.indexOf(to) >= TAB_PATHS.indexOf(from) ? 1 : -1;
}

/**
 * Brush wipe across the screen when the main tab changes. The destination is revealed
 * behind the band's trailing edge. A newer tab change restarts it; reduced motion skips it.
 */
export function PaintWipe({ tab }: { tab: TabPath | null }) {
  const prev = useRef<TabPath | null>(tab);
  const [run, setRun] = useState<{ id: number; dir: 1 | -1; to: TabPath } | null>(null);

  useEffect(() => {
    const from = prev.current;
    prev.current = tab;
    if (!from || !tab || from === tab) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRun((r) => ({ id: (r?.id ?? 0) + 1, dir: wipeDirection(from, tab), to: tab }));
  }, [tab]);

  if (!run) return null;
  const [a, b] = TAB_PAINT[run.to];
  return (
    <div
      key={run.id}
      aria-hidden
      data-testid="paint-wipe"
      className="paint-wipe pointer-events-none fixed inset-0 z-30 overflow-hidden"
      data-dir={run.dir < 0 ? "back" : "forward"}
      onAnimationEnd={(e) => e.target === e.currentTarget && setRun(null)}
    >
      <div className="paint-wipe-cover absolute inset-0 bg-canvas" />
      <svg
        className="paint-wipe-band absolute inset-y-0 h-full w-[70vw] min-w-[280px]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ transform: run.dir < 0 ? "scaleX(-1)" : undefined }}
      >
        <defs>
          <linearGradient id={`pw-${run.id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#pw-${run.id})`}
          d="M0 0 H82 C88 6 84 12 90 18 C96 24 88 30 94 38 C100 46 90 52 96 60 C100 68 90 74 95 82 C99 90 88 94 92 100 H0 Z"
        />
        <path fill="#fff" opacity=".18" d="M10 0 H22 L18 100 H8 Z M40 0 H46 L44 100 H38 Z" />
      </svg>
    </div>
  );
}

/** Small corner splash for the current tab; decorative, never covers controls. */
export function CornerSplash({ tab }: { tab: TabPath | null }) {
  if (!tab) return null;
  const [a, b] = TAB_PAINT[tab];
  return (
    <svg
      aria-hidden
      data-testid="corner-splash"
      viewBox="0 0 120 120"
      className="pointer-events-none absolute right-0 top-0 -z-10 size-20 opacity-90 md:size-36"
    >
      <path
        fill={a}
        d="M120 0 V70 C108 74 104 60 92 64 C78 68 82 48 68 44 C54 40 60 22 50 12 C46 6 50 0 50 0 Z"
      />
      <path fill={b} d="M120 0 V38 C112 40 110 30 100 30 C90 30 92 18 84 14 C78 10 80 0 80 0 Z" />
      <path fill={a} d="M96 64 C98 76 97 88 99 96 C100 101 94 101 95 96 C96 88 94 76 96 64 Z" />
      <circle cx="58" cy="58" r="3" fill={a} />
      <circle cx="74" cy="72" r="2" fill={b} />
      <circle cx="42" cy="30" r="2.2" fill={b} />
    </svg>
  );
}

/**
 * Dropdown section with a small paint wipe when it opens: the same brush band as the tab
 * wipe, scaled to the panel. Reduced motion skips the wipe (CSS).
 */
export function PaintFold({
  id,
  title,
  meta,
  open,
  onToggle,
  paint = TAB_PAINT["/"],
  children,
}: {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  open: boolean;
  onToggle: () => void;
  paint?: [string, string];
  children: ReactNode;
}) {
  const [run, setRun] = useState(0);
  const [a, b] = paint;
  return (
    <section aria-labelledby={`${id}-title`} className="border-b border-line">
      <h2 id={`${id}-title`} className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => {
            if (!open) setRun((r) => r + 1);
            onToggle();
          }}
          className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span className="min-w-0">
            <span className="block text-[20px] leading-[1.2] md:text-[24px]">{title}</span>
            {meta && <span className="mt-0.5 block text-[14px] text-ink-muted">{meta}</span>}
          </span>
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-[18px] transition-transform duration-300"
            style={{
              transform: open ? "rotate(45deg)" : undefined,
              background: open ? a : undefined,
              color: open ? "#fff" : undefined,
              borderColor: open ? a : undefined,
            }}
          >
            +
          </span>
        </button>
      </h2>
      {open && (
        <div id={`${id}-panel`} className="relative pb-6">
          {children}
          {run > 0 && (
            <div
              key={run}
              aria-hidden
              data-testid="fold-wipe"
              className="fold-wipe pointer-events-none absolute inset-0 overflow-hidden"
              onAnimationEnd={(e) => e.target === e.currentTarget && setRun(0)}
            >
              <div className="fold-wipe-cover absolute inset-0 bg-canvas" />
              <svg
                className="fold-wipe-band absolute inset-y-0 h-full w-[60%] min-w-[160px]"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={`fw-${id}-${run}`} x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor={a} />
                    <stop offset="1" stopColor={b} />
                  </linearGradient>
                </defs>
                <path
                  fill={`url(#fw-${id}-${run})`}
                  d="M0 0 H82 C88 6 84 12 90 18 C96 24 88 30 94 38 C100 46 90 52 96 60 C100 68 90 74 95 82 C99 90 88 94 92 100 H0 Z"
                />
              </svg>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
