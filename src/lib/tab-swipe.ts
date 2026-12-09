/** Main tabs in bottom-bar order; swipes and the paint wipe follow this order. */
export const TAB_PATHS = ["/", "/feed", "/plan", "/friends", "/profile"] as const;
export type TabPath = (typeof TAB_PATHS)[number];

/** Which main tab a path belongs to (null for focused or unrelated screens). */
export function tabOf(pathname: string): TabPath | null {
  if (pathname === "/" || pathname.startsWith("/discover") || pathname.startsWith("/collections")) return "/";
  if (pathname.startsWith("/feed")) return "/feed";
  if (pathname === "/plan" || pathname.startsWith("/suggestions")) return "/plan";
  if (pathname.startsWith("/friends") || pathname.startsWith("/people")) return "/friends";
  if (pathname.startsWith("/profile") || pathname.startsWith("/visits")) return "/profile";
  return null;
}

const EDGE = 24; // px kept free for native back/forward edge gestures
const MIN_DX = 70;

/**
 * Tab to move to after a horizontal swipe, or null. Only a deliberate, mostly horizontal
 * swipe that starts away from the screen edges on a top-level tab screen counts.
 */
export function swipeTarget(
  current: TabPath | null,
  start: { x: number; y: number },
  end: { x: number; y: number },
  width: number,
): TabPath | null {
  if (!current) return null;
  if (start.x < EDGE || start.x > width - EDGE) return null;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < MIN_DX || Math.abs(dx) < Math.abs(dy) * 2) return null;
  const i = TAB_PATHS.indexOf(current);
  return TAB_PATHS[dx < 0 ? i + 1 : i - 1] ?? null;
}
