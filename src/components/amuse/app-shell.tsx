import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Compass, Route as RouteIcon, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { DemoMenu } from "./demo-menu";
import { LanguageSwitch } from "./language-switch";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/brand/amuse-logo.png"
      alt="amuse"
      width={800}
      height={211}
      className={cn("h-7 w-auto", className)}
    />
  );
}

export function DemoBadge() {
  const { t } = useT();
  return (
    <span className="inline-flex items-center rounded-full border border-ink/70 px-2 py-0.5 text-xs font-medium tracking-wide text-ink">
      {t("demo.badge")}
    </span>
  );
}

function useNavItems() {
  const { t } = useT();
  return [
    {
      to: "/",
      label: t("nav.explore"),
      icon: Compass,
      match: (p: string) => p === "/" || p.startsWith("/collections"),
    },
    {
      to: "/routes",
      label: t("nav.route"),
      icon: RouteIcon,
      match: (p: string) => p.startsWith("/routes") || p.startsWith("/plan"),
    },
    {
      to: "/journal",
      label: t("nav.journal"),
      icon: BookOpen,
      match: (p: string) => p.startsWith("/journal") || p.startsWith("/visits"),
    },
  ] as const;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useT();
  const { state, dismissNotice, hydrated } = useDemo();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = useNavItems();
  const focused = pathname.startsWith("/plan") || pathname.startsWith("/shared");

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/85">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-5 md:px-10">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 rounded-md"
            aria-label="amuse home"
          >
            <Logo />
          </Link>
          <DemoBadge />
          <nav aria-label={t("nav.main")} className="ml-6 hidden md:block">
            <ul className="flex items-center gap-1">
              {items.map((item) => {
                const active = item.match(pathname);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-[10px] px-3 py-2 text-[15px] transition-colors",
                        active
                          ? "bg-cobalt-soft font-medium text-cobalt"
                          : "text-ink-muted hover:text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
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
        <div role="note" className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-5 py-2.5 text-sm text-ink-muted md:px-10">
            <span className="flex-1">{t("demo.notice")}</span>
            <button
              type="button"
              onClick={dismissNotice}
              className="shrink-0 rounded-md px-2 py-1 font-medium text-cobalt hover:bg-cobalt-soft"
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
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden"
        >
          <ul className="mx-auto grid max-w-md grid-cols-3">
            {items.map((item) => {
              const active = item.match(pathname);
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center gap-0.5 pt-1.5 text-xs",
                      active ? "font-medium text-cobalt" : "text-ink-muted",
                    )}
                  >
                    <Icon aria-hidden className="size-5" />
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
