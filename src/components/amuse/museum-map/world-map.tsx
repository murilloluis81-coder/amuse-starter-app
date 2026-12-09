import { useEffect, useRef, useState } from "react";

import { countryName, countryPoint, MAP_H, MAP_W, project } from "@/data/world/countries";
import { LAND_PATH } from "@/data/world/land-path";
import { cn } from "@/lib/utils";

import { useMapCopy } from "./copy";

export interface MapCountry {
  code: string;
  museumCount: number;
}

const DROPS = [
  ["bg-cobalt", -46, -30, 14], ["bg-coral", 40, -38, 11], ["bg-gold", 52, 14, 9], ["bg-teal", -38, 36, 12],
  ["bg-magenta", 8, -56, 8], ["bg-cobalt", 22, 48, 10], ["bg-coral", -60, 6, 7], ["bg-gold", -16, -48, 6],
  ["bg-teal", 64, -10, 6], ["bg-magenta", -28, 58, 7], ["bg-cobalt", 34, 26, 5], ["bg-coral", -8, 30, 6],
] as const;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Locally drawn world map with one dot per visited country. Selecting a dot bursts it into
 * paint and then calls onOpen once; rapid taps during the burst are ignored.
 */
export function WorldMap({ countries, onOpen }: { countries: MapCountry[]; onOpen: (code: string) => void }) {
  const { m, lang } = useMapCopy();
  const [burst, setBurst] = useState<{ code: string; x: number; y: number; n: number } | null>(null);
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const select = (code: string, x: number, y: number) => {
    if (lock.current) return;
    if (reducedMotion()) {
      onOpen(code);
      return;
    }
    lock.current = true;
    setBurst((b) => ({ code, x, y, n: (b?.n ?? 0) + 1 }));
    timer.current = setTimeout(() => {
      lock.current = false;
      setBurst(null);
      onOpen(code);
    }, 600);
  };

  const vb = frame(countries);
  return (
    <div className="relative mt-4 overflow-hidden rounded-[12px] bg-cobalt-soft" role="group" aria-label={m("mapLabel")}>
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="block h-auto w-full" aria-hidden>
        <path d={LAND_PATH} className="fill-surface stroke-line" strokeWidth={0.6} />
      </svg>
      {spread(countries, vb).map(({ c, left, top, ax, ay }) => {
        const name = countryName(c.code, lang);
        const active = burst?.code === c.code;
        const moved = Math.abs(ax - left) > 0.5 || Math.abs(ay - top) > 0.5;
        return (
          <span key={c.code}>
            {moved && (
              <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
                <line x1={`${ax}%`} y1={`${ay}%`} x2={`${left}%`} y2={`${top}%`} className="stroke-cobalt" strokeWidth={1} />
                <circle cx={`${ax}%`} cy={`${ay}%`} r={2} className="fill-cobalt" />
              </svg>
            )}
            <button
              type="button"
              onClick={() => select(c.code, left, top)}
              aria-label={m("dot", { country: name, n: c.museumCount })}
              className="group absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-ink sm:size-11"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <span
                aria-hidden
                className={cn(
                  "block size-3 rounded-full bg-cobalt ring-2 ring-surface transition-transform duration-150 group-hover:scale-125",
                  active && "museum-dot-pop",
                )}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute top-full z-10 -mt-1 hidden whitespace-nowrap rounded-[4px] bg-ink px-1.5 py-0.5 text-[11px] font-bold text-surface group-hover:block group-focus-visible:block"
              >
                {name}
              </span>
            </button>
          </span>
        );
      })}
      {burst && (
        <span
          key={burst.n}
          aria-hidden
          data-testid="paint-burst"
          className="pointer-events-none absolute"
          style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
        >
          {DROPS.map(([color, dx, dy, size], i) => (
            <span
              key={i}
              className={cn("museum-drop absolute rounded-[48%_52%_45%_55%]", color)}
              style={{
                width: size,
                height: size * (i % 3 === 0 ? 1.6 : 1),
                left: -size / 2,
                top: -size / 2,
                ["--dx" as string]: `${dx}px`,
                ["--dy" as string]: `${dy}px`,
                animationDelay: `${(i % 4) * 18}ms`,
              }}
            />
          ))}
        </span>
      )}
    </div>
  );
}

/**
 * Frame the visited countries: zoom to their bounding box (kept at the map's 2.5:1 shape,
 * never closer than a ~quarter of the world) so nearby countries don't overlap on phones.
 */
function frame(countries: MapCountry[]) {
  const pts = countries.map((c) => countryPoint(c.code)).filter((p) => p !== undefined).map((p) => project(p.lat, p.lng));
  if (pts.length === 0) return { x: 0, y: 0, w: MAP_W, h: MAP_H };
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const ratio = MAP_W / MAP_H;
  let w = Math.max(280, (maxX - minX) * 1.3 + 80, ((maxY - minY) * 1.3 + 60) * ratio);
  w = Math.min(w, MAP_W);
  const h = w / ratio;
  const x = Math.min(Math.max(0, (minX + maxX) / 2 - w / 2), MAP_W - w);
  const y = Math.min(Math.max(0, (minY + maxY) / 2 - h / 2), MAP_H - h);
  return { x, y, w, h };
}

/**
 * Dot positions in % of the map box. Dots closer than one tap target are pushed apart
 * (a thin line keeps them tied to the real spot), so every country stays tappable on phones;
 * the Countries list is the second way in.
 */
function spread(countries: MapCountry[], vb: { x: number; y: number; w: number; h: number }) {
  const ratio = vb.w / vb.h;
  const MIN = 10; // % of width ≈ 36 px on a 360 px phone map
  const dots = countries.flatMap((c) => {
    const pt = countryPoint(c.code);
    if (!pt) return [];
    const { x, y } = project(pt.lat, pt.lng);
    const ax = ((x - vb.x) / vb.w) * 100;
    const ay = ((y - vb.y) / vb.h) * 100;
    return [{ c, ax, ay, left: ax, top: ay }];
  });
  for (let it = 0; it < 40; it++) {
    for (let i = 0; i < dots.length; i++)
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i]!, b = dots[j]!;
        const dx = b.left - a.left;
        const dy = (b.top - a.top) / ratio; // same units as width %
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= MIN) continue;
        const push = (MIN - d) / 2;
        const ux = dx / d || 1, uy = dy / d;
        a.left -= ux * push; b.left += ux * push;
        a.top -= uy * push * ratio; b.top += uy * push * ratio;
      }
    for (const d of dots) {
      d.left = Math.min(95, Math.max(5, d.left));
      d.top = Math.min(90, Math.max(10, d.top));
    }
  }
  return dots;
}

/** Small paint accent left near a destination heading. */
export function PaintAccent({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 60" aria-hidden className={cn("pointer-events-none h-14 w-20", className)}>
      <path d="M8 34c10-18 32-24 50-14 9 5 10 16 1 20-12 6-26-4-38 2-8 4-17 1-13-8z" className="fill-cobalt" opacity={0.9} />
      <circle cx="66" cy="12" r="5" className="fill-coral" />
      <circle cx="72" cy="30" r="3" className="fill-gold" />
      <circle cx="14" cy="50" r="3.5" className="fill-teal" />
      <circle cx="54" cy="52" r="2.5" className="fill-magenta" />
    </svg>
  );
}
