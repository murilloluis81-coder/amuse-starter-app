import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "amuse" },
      { name: "description", content: "amuse" },
      { property: "og:title", content: "amuse" },
      { property: "og:description", content: "amuse" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <h1 className="text-5xl font-semibold tracking-tight text-foreground">amuse</h1>
    </main>
  );
}
