import type { RoutePlan } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";

/**
 * Simple room-connection schematic, labelled Schematic · Demo.
 * Deliberately diagrammatic so it cannot be mistaken for live GPS.
 */
export function RouteMap({ plan }: { plan: RoutePlan }) {
  const { t, loc } = useT();
  const rooms = catalogueService.listRooms();
  const roomStops = new Map<string, number[]>();
  plan.stops.forEach((s, i) => {
    const room = catalogueService.getArtwork(s.artworkId)?.roomId;
    if (room) roomStops.set(room, [...(roomStops.get(room) ?? []), i + 1]);
  });
  const W = 340;
  const H = 120;
  const px = (x: number) => (x / 100) * (W - 40) + 20;

  return (
    <figure className="rounded-2xl border border-line bg-surface p-4">
      <figcaption className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium">{t("route.schematic")}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={t("route.schematic")}
      >
        <line
          x1={px(rooms[0]?.position.x ?? 0)}
          y1={60}
          x2={px(rooms.at(-1)?.position.x ?? 100)}
          y2={60}
          stroke="var(--control-line)"
          strokeWidth={2}
          strokeDasharray="4 4"
        />
        {rooms.map((r) => {
          const stops = roomStops.get(r.id);
          const isEntrance = r.id === plan.startRoomId;
          return (
            <g key={r.id}>
              <rect
                x={px(r.position.x) - 26}
                y={36}
                width={52}
                height={48}
                rx={8}
                fill={stops ? "var(--cobalt-soft)" : "var(--surface)"}
                stroke={stops ? "var(--cobalt)" : "var(--control-line)"}
                strokeWidth={1.5}
              />
              <text
                x={px(r.position.x)}
                y={isEntrance ? 64 : 58}
                textAnchor="middle"
                fontSize={11}
                fill="var(--ink)"
                fontFamily="var(--font-sans)"
              >
                {isEntrance ? loc(r.label) : r.id}
              </text>
              {stops && (
                <text
                  x={px(r.position.x)}
                  y={74}
                  textAnchor="middle"
                  fontSize={10}
                  fill="var(--cobalt)"
                  fontWeight={600}
                  fontFamily="var(--font-sans)"
                >
                  {stops.join(" · ")}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-sm text-ink-muted">{t("route.mapNote")}</p>
    </figure>
  );
}
