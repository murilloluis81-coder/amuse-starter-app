import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, Newspaper, Route as RouteIcon, SlidersHorizontal, User } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { DemoMenu } from "./demo-menu";
import { LanguageSwitch } from "./language-switch";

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
  if (status === "reviewed") return null;
  if (status === "demo") return <DemoBadge />;
  return (
    <span className="inline-flex items-center rounded-[4px] border border-control-line px-1.5 py-px text-[12px] font-medium leading-4 text-ink-muted">
      {t("data.unreviewed")}
    </span>
  );
}

function useNavItems() {
  const { t } = useT();
  return [
    {
      to: "/discover",
      label: t("nav.discover"),
      icon: Compass,
      match: (p: string) => p.startsWith("/discover") || p.startsWith("/collections"),
    },
    {
      to: "/visit",
      label: t("nav.visit"),
      icon: RouteIcon,
      match: (p: string) =>
        p === "/" || p.startsWith("/visit") || p.startsWith("/routes") || p.startsWith("/plan"),
    },
    {
      to: "/feed",
      label: t("nav.feed"),
      icon: Newspaper,
      match: (p: string) => p.startsWith("/feed"),
    },
    {
      to: "/profile",
      label: t("nav.profile"),
      icon: User,
      match: (p: string) => p.startsWith("/profile") || p.startsWith("/visits"),
    },
  ] as const;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useT();
  const { state, dismissNotice, hydrated } = useDemo();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = useNavItems();
  // Focused survey hides the bottom bar but keeps a clear Back control (DESIGN_SYSTEM §8.3).
  const focused = pathname.startsWith("/plan") || pathname.startsWith("/shared");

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
            to="/discover"
            className="flex shrink-0 items-center py-2"
            aria-label="amuse — Discover"
          >
            <Logo />
          </Link>
          <DemoBadge />
          <nav aria-label={t("nav.main")} className="ml-8 hidden md:block">
            <ul className="flex items-center gap-6">
              {items.map((item) => {
                const active = item.match(pathname);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "border-b-2 py-2 text-[15px] transition-colors",
                        active
                          ? "border-cobalt font-bold text-cobalt"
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

      {hydrated && !state.noticeDismissed && (
        <div role="note" className="border-b border-line bg-frame">
          <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-5 py-2 text-[13px] text-ink-muted md:px-12">
            <span className="flex-1">{t("demo.notice")}</span>
            <button
              type="button"
              onClick={dismissNotice}
              className="min-h-9 shrink-0 px-2 font-medium text-cobalt underline-offset-2 hover:underline"
            >
              {t("demo.dismiss")}
            </button>
          </div>
        </div>
      )}

      <main id="main" className={cn("flex-1", !focused && "pb-24 md:pb-0")}>
        {children}
      </main>

      {!focused && (
        <nav
          aria-label={t("nav.main")}
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas md:hidden"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-4">
            {items.map((item) => {
              const active = item.match(pathname);
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center gap-0.5 pt-1.5 text-[12px]",
                      active ? "font-bold text-cobalt" : "text-ink",
                    )}
                  >
                    <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <Toaster position="top-center" />
    </div>
  );
}
