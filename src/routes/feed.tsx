import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old Feed link: the feed is now the home screen. */
export const Route = createFileRoute("/feed")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
