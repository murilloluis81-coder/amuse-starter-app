import type { Lang } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";

const options: { id: Lang; short: string; label: string }[] = [
  { id: "en", short: "EN", label: "English" },
  { id: "es", short: "ES", label: "Español" },
];

/** Switching language keeps the current screen, route and progress. */
export function LanguageSwitch() {
  const { t } = useT();
  const { state, setLang } = useDemo();
  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className="flex rounded-[10px] border border-control-line p-0.5"
    >
      {options.map((o) => {
        const active = state.lang === o.id;
        return (
          <button
            key={o.id}
            type="button"
            lang={o.id}
            aria-pressed={active}
            aria-label={o.label}
            onClick={() => setLang(o.id)}
            className={cn(
              "min-h-9 min-w-10 rounded-[8px] px-2 text-sm font-medium transition-colors",
              active ? "bg-ink text-surface" : "text-ink-muted hover:text-ink",
            )}
          >
            {o.short}
          </button>
        );
      })}
    </div>
  );
}
