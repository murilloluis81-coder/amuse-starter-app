import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old Discover link: Discover is now the home screen. */
export const Route = createFileRoute("/discover")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
