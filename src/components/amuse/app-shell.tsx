import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Compass, Newspaper, Plus, SlidersHorizontal, User, Users } from "lucide-react";
import { useRef, type ReactNode, type TouchEvent } from "react";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useT } from "@/i18n/use-t";
import { swipeTarget, tabOf } from "@/lib/tab-swipe";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { DemoMenu } from "./demo-menu";
import { LanguageSwitch } from "./language-switch";
import { CornerSplash, PaintWipe } from "./paint";
import { LaunchReveal } from "./launch-reveal";

/** Supplied painted wordmark; min 120px visible width (docs/DESIGN_SYSTEM.md §2). */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/brand/amuse-logo.png"
      alt="amuse"
      width={800}
      height={211}
      className={cn("h-auto w-[132px] md:w-[152px]", className)}
    />
  );
}

export function DemoBadge() {
  const { t } = useT();
  return (
    <span className="inline-flex items-center rounded-[4px] border border-ink px-1.5 py-px text-[12px] font-medium leading-4 text-ink">
      {t("demo.badge")}
    </span>
  );
}

/** Labels where content comes from: fictional demo or unreviewed team database. */
export function DataBadge({ status }: { status: "demo" | "unreviewed" | "reviewed" }) {
  const { t } = useT();
  // Visitor experience shows no data-review labels; only fictional fixtures are marked.
  if (status !== "demo") return null;
  return <DemoBadge />;
}

function useNavItems() {
  const { t } = useT();
  return [
    { to: "/", label: t("nav.discover"), icon: Compass },
    { to: "/feed", label: t("nav.feed"), icon: Newspaper },
    { to: "/plan", label: t("nav.plan"), icon: Plus, primary: true },
    { to: "/friends", label: t("nav.friends"), icon: Users },
    { to: "/profile", label: t("nav.profile"), icon: User },
  ] as const;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useT();
  const { state, dismissNotice, hydrated } = useDemo();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = useNavItems();
  // Focused survey hides the bottom bar but keeps a clear Back control (DESIGN_SYSTEM §8.3).
  // Focused screens hide the tab bar: the survey (own Back/Continue) and an artwork stop
  // (own Listen / Scan / Next stop bar).
  const planStep = useRouterState({
    select: (s) => (s.location.search as Record<string, unknown>)["step"],
  });
  const navigate = useNavigate();
  const touch = useRef<{ x: number; y: number; ok: boolean } | null>(null);
  const tab = tabOf(pathname);
  const focused =
    (pathname.startsWith("/plan") && planStep !== undefined) ||
    pathname.startsWith("/shared") ||
    /^\/routes\/[^/]+\/stops\//.test(pathname);

  // Swipe only on top-level tab screens; gestures starting in a horizontal scroller
  // (carousels) or a form field are left alone.
  const onTouchStart = (e: TouchEvent) => {
    const p = e.touches[0];
    const el = e.target as HTMLElement;
    const ok =
      !focused && !el.closest("input, textarea, select, [data-no-swipe], .overflow-x-auto");
    touch.current = p ? { x: p.clientX, y: p.clientY, ok } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    const p = e.changedTouches[0];
    touch.current = null;
    if (!start?.ok || !p || focused) return;
    const to = swipeTarget(tab, start, { x: p.clientX, y: p.clientY }, window.innerWidth);
    if (to) void navigate({ to });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only z-50 bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("skip")}
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-5 md:h-[72px] md:px-12">
          <Link
            to="/"
            className="flex shrink-0 items-center py-2"
            aria-label={t("home.label")}
            onClick={(e) => {
              // Already Home: back to the welcome section, no wipe or launch reveal.
              if (pathname !== "/") return;
              e.preventDefault();
              const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
            }}
          >
            <Logo />
          </Link>
          <nav aria-label={t("nav.main")} className="ml-8 hidden md:block">
            <ul className="flex items-center gap-6">
              {items.map((item) => {
                const active = tab === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "border-b-2 py-2 text-[15px] transition-colors",
                        active
                          ? "border-ink font-bold text-ink"
                          : "border-transparent text-ink hover:border-line",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <LanguageSwitch />
            <DemoMenu
              trigger={
                <Button variant="ghost" size="icon-touch" aria-label={t("demo.menu")}>
                  <SlidersHorizontal />
                </Button>
              }
            />
          </div>
        </div>
      </header>

      <main
        id="main"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className={cn(
          "relative isolate flex-1",
          !focused && "pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] md:pb-0",
        )}
      >
        {!focused && <CornerSplash tab={tab} />}
        {children}
      </main>
      {!focused && <PaintWipe tab={tab} />}

      {!focused && (
        <nav
          aria-label={t("nav.main")}
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas md:hidden"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {items.map((item) => {
              const active = tab === item.to;
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-14 flex-col items-center justify-center gap-0.5 pt-1.5 text-[12px] text-ink",
                      active && "font-bold",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-4 top-0 h-0.5 rounded-full",
                        active ? "bg-ink" : "bg-transparent",
                      )}
                    />
                    {"primary" in item ? (
                      <span
                        aria-hidden
                        className="grid size-7 place-items-center rounded-md bg-ink text-canvas"
                      >
                        <Icon className="size-[18px]" strokeWidth={2.25} />
                      </span>
                    ) : (
                      <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <LaunchReveal />
      <Toaster position="top-center" />
    </div>
  );
}
