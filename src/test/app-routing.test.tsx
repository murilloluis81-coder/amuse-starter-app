import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Discover-first navigation", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  it("opens Discover at / and keeps feed, planning, friends and the old discover link", () => {
    expect(router.matchRoutes("/").at(-1)?.routeId).toBe("/");
    expect(router.matchRoutes("/plan").at(-1)?.routeId).toBe("/plan");
    expect(router.matchRoutes("/friends").at(-1)?.routeId).toBe("/friends");
    expect(router.matchRoutes("/feed").at(-1)?.routeId).toBe("/feed");
    expect(router.matchRoutes("/discover").at(-1)?.routeId).toBe("/discover");
  });
});
