/**
 * Intentional abstract layout placeholders for the fictional demo works (docs/DEMO_CONTENT.md).
 * They are schematic assets, not substitutes for authentic paintings.
 */
import type { ReactNode } from "react";

const c = (name: string) => `var(--${name})`;

type Draw = (w: number, h: number) => ReactNode;

const drawings: Record<string, Draw> = {
  d01: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("placeholder-sand")} />
      <rect
        x={w * 0.12}
        y={h * 0.52}
        width={w * 0.76}
        height={h * 0.36}
        fill={c("placeholder-ochre")}
      />
      <rect
        x={w * 0.18}
        y={h * 0.3}
        width={w * 0.5}
        height={h * 0.26}
        fill={c("gold")}
        opacity={0.85}
      />
      <rect
        x={w * 0.5}
        y={h * 0.36}
        width={w * 0.34}
        height={h * 0.2}
        fill={c("coral")}
        opacity={0.55}
      />
      <rect
        x={w * 0.34}
        y={h * 0.08}
        width={w * 0.3}
        height={h * 0.18}
        fill={c("surface")}
        opacity={0.92}
      />
    </>
  ),
  d02: (w, h) => {
    const n = 4;
    const gap = w * 0.04;
    const aw = (w * 0.84 - gap * (n - 1)) / n;
    return (
      <>
        <rect width={w} height={h} fill={c("cobalt-soft")} />
        {Array.from({ length: n }, (_, i) => {
          const x = w * 0.08 + i * (aw + gap);
          const top = h * 0.26;
          return (
            <path
              key={i}
              d={`M${x} ${h * 0.88} V${top + aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${x + aw} ${top + aw / 2} V${h * 0.88} Z`}
              fill={i === 2 ? c("cobalt-deep") : c("cobalt")}
            />
          );
        })}
      </>
    );
  },
  d03: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("placeholder-sand")} />
      <ellipse
        cx={w * 0.3}
        cy={h * 0.58}
        rx={w * 0.16}
        ry={h * 0.26}
        fill={c("placeholder-stone")}
        transform={`rotate(12 ${w * 0.3} ${h * 0.58})`}
      />
      <circle cx={w * 0.31} cy={h * 0.26} r={w * 0.08} fill={c("placeholder-stone")} />
      <ellipse
        cx={w * 0.71}
        cy={h * 0.6}
        rx={w * 0.15}
        ry={h * 0.24}
        fill={c("ink-muted")}
        opacity={0.7}
        transform={`rotate(-12 ${w * 0.71} ${h * 0.6})`}
      />
      <circle cx={w * 0.7} cy={h * 0.3} r={w * 0.075} fill={c("ink-muted")} opacity={0.7} />
    </>
  ),
  d04: (w, h) => {
    const xs = [0.1, 0.18, 0.24, 0.42, 0.5, 0.56, 0.78, 0.9];
    const ys = [0.12, 0.2, 0.38, 0.46, 0.52, 0.7, 0.86];
    return (
      <>
        <rect width={w} height={h} fill={c("frame")} />
        {xs.map((x) => (
          <line
            key={`x${x}`}
            x1={w * x}
            y1={h * 0.06}
            x2={w * x}
            y2={h * 0.94}
            stroke={c("placeholder-charcoal")}
            strokeWidth={0.8}
          />
        ))}
        {ys.map((y) => (
          <line
            key={`y${y}`}
            x1={w * 0.06}
            y1={h * y}
            x2={w * 0.94}
            y2={h * y}
            stroke={c("placeholder-charcoal")}
            strokeWidth={0.8}
          />
        ))}
        <line
          x1={w * 0.06}
          y1={h * 0.94}
          x2={w * 0.94}
          y2={h * 0.06}
          stroke={c("placeholder-charcoal")}
          strokeWidth={3.2}
        />
      </>
    );
  },
  d05: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("frame")} />
      <rect
        x={w * 0.14}
        y={h * 0.12}
        width={w * 0.5}
        height={h * 0.46}
        fill={c("coral")}
        opacity={0.85}
      />
      <rect
        x={w * 0.34}
        y={h * 0.38}
        width={w * 0.52}
        height={h * 0.42}
        fill={c("coral")}
        opacity={0.75}
      />
      <rect
        x={w * 0.22}
        y={h * 0.64}
        width={w * 0.3}
        height={h * 0.24}
        fill={c("danger")}
        opacity={0.55}
      />
    </>
  ),
  d06: (w, h) => {
    const bands = [0.2, 0.32, 0.44, 0.47, 0.6, 0.74, 0.88];
    return (
      <>
        <rect width={w} height={h} fill={c("surface")} />
        {bands.map((y, i) => (
          <rect
            key={y}
            x={0}
            y={h * y}
            width={w}
            height={i === 3 ? h * 0.025 : h * 0.1}
            fill={i === 3 ? c("surface") : c("teal")}
            opacity={i === 3 ? 1 : 0.35 + i * 0.09}
          />
        ))}
      </>
    );
  },
  d07: (w, h) => {
    const figs = [
      { x: 0.24, top: 0.36 },
      { x: 0.44, top: 0.18 },
      { x: 0.6, top: 0.42 },
    ];
    return (
      <>
        <rect width={w} height={h} fill={c("placeholder-sand")} />
        {figs.map((f) => (
          <g key={f.x} fill={c("placeholder-stone")}>
            <circle cx={w * f.x} cy={h * f.top} r={h * 0.07} />
            <rect
              x={w * f.x - h * 0.09}
              y={h * (f.top + 0.09)}
              width={h * 0.18}
              height={h * (0.88 - f.top - 0.09)}
              rx={h * 0.08}
            />
          </g>
        ))}
      </>
    );
  },
  d08: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("frame")} />
      <rect y={h * 0.76} width={w} height={h * 0.24} fill={c("placeholder-stone")} />
      <rect y={h * 0.74} width={w} height={h * 0.025} fill={c("gold")} />
    </>
  ),
  d09: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("placeholder-sand")} />
      <rect y={h * 0.66} width={w} height={h * 0.34} fill={c("placeholder-ochre")} opacity={0.6} />
      <circle cx={w * 0.26} cy={h * 0.56} r={w * 0.1} fill={c("coral")} />
      <rect x={w * 0.42} y={h * 0.4} width={w * 0.18} height={h * 0.26} fill={c("gold")} />
      <polygon
        points={`${w * 0.66},${h * 0.66} ${w * 0.78},${h * 0.42} ${w * 0.9},${h * 0.66}`}
        fill={c("teal")}
      />
    </>
  ),
  d10: (w, h) => {
    const marks = [
      [0.2, 0.14, 3],
      [0.55, 0.2, 1.2],
      [0.36, 0.3, 2.4],
      [0.7, 0.36, 3],
      [0.24, 0.48, 1],
      [0.5, 0.52, 2.6],
      [0.78, 0.6, 1.4],
      [0.3, 0.7, 3],
      [0.62, 0.82, 2],
      [0.2, 0.88, 1.2],
    ] as const;
    return (
      <>
        <rect width={w} height={h} fill={c("placeholder-night")} />
        {marks.map(([x, y, sw]) => (
          <line
            key={`${x}-${y}`}
            x1={w * x}
            y1={h * y}
            x2={w * x + w * 0.12}
            y2={h * y - h * 0.03}
            stroke={c("magenta")}
            strokeWidth={sw}
            strokeLinecap="round"
            opacity={sw > 2 ? 1 : 0.6}
          />
        ))}
      </>
    );
  },
  d11: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("ink")} />
      <rect x={w * 0.24} y={h * 0.12} width={w * 0.52} height={h * 0.8} fill={c("frame")} />
      <rect
        x={w * 0.62}
        y={h * 0.12}
        width={w * 0.07}
        height={h * 0.8}
        fill={c("placeholder-ochre")}
      />
    </>
  ),
  d12: (w, h) => (
    <>
      <rect width={w} height={h} fill={c("placeholder-sand")} />
      <rect
        x={w * 0.06}
        y={h * 0.08}
        width={w * 0.4}
        height={h * 0.38}
        rx={6}
        fill={c("placeholder-leaf")}
      />
      <rect
        x={w * 0.54}
        y={h * 0.1}
        width={w * 0.38}
        height={h * 0.3}
        rx={6}
        fill={c("coral")}
        opacity={0.8}
      />
      <rect
        x={w * 0.08}
        y={h * 0.56}
        width={w * 0.3}
        height={h * 0.34}
        rx={6}
        fill={c("coral")}
        opacity={0.7}
      />
      <rect
        x={w * 0.5}
        y={h * 0.5}
        width={w * 0.42}
        height={h * 0.4}
        rx={6}
        fill={c("placeholder-leaf")}
        opacity={0.85}
      />
      <path
        d={`M0 ${h * 0.5} C ${w * 0.3} ${h * 0.42}, ${w * 0.5} ${h * 0.58}, ${w} ${h * 0.46}`}
        stroke={c("frame")}
        strokeWidth={h * 0.05}
        fill="none"
      />
    </>
  ),
};

export function ArtworkPlaceholder({
  imageKey,
  aspect,
  label,
}: {
  imageKey: string;
  aspect: number;
  label: string;
}) {
  const h = 100;
  const w = Math.round(h * aspect);
  const draw = drawings[imageKey];
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      {draw ? draw(w, h) : <rect width={w} height={h} fill={c("frame")} />}
    </svg>
  );
}
