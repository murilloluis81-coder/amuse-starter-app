import { Check, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import type { TimeBreakdown } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1200px] px-5 py-8 md:px-10 md:py-12", className)}>
      {children}
    </div>
  );
}

/** Empty / error / unavailable states share one calm layout. */
export function StateMessage({
  icon,
  title,
  body,
  action,
  tone = "neutral",
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  tone?: "neutral" | "warning";
}) {
  return (
    <div
      role={tone === "warning" ? "alert" : undefined}
      className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center"
    >
      {icon && <div className="mb-4 text-ink-muted [&_svg]:size-7">{icon}</div>}
      <h2 className="text-[25px] leading-[31px]">{title}</h2>
      {body && <p className="mt-2 text-[15px] text-ink-muted">{body}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function LoadingBlock({ label }: { label?: string }) {
  const { t } = useT();
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-ink-muted">
      <Loader2 aria-hidden className="size-5 animate-spin" />
      <span>{label ?? t("common.loading")}</span>
    </div>
  );
}

/** Waits for local preview state to load from this browser before rendering state-dependent pages. */
export function HydrationGate({ children }: { children: ReactNode }) {
  const { hydrated } = useDemo();
  return hydrated ? <>{children}</> : <LoadingBlock />;
}

export function ChoiceChip({
  selected,
  onToggle,
  children,
}: {
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] transition-colors duration-150",
        selected
          ? "border-cobalt bg-cobalt-soft font-medium text-cobalt"
          : "border-control-line bg-surface text-ink hover:border-ink",
      )}
    >
      {selected && <Check aria-hidden className="size-4" />}
      {children}
    </button>
  );
}

export function OptionCard({
  name,
  value,
  checked,
  onChange,
  label,
  hint,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-14 cursor-pointer items-center gap-3 rounded-[10px] border px-4 py-3 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt",
        checked
          ? "border-cobalt bg-cobalt-soft"
          : "border-control-line bg-surface hover:border-ink",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          checked ? "border-cobalt" : "border-control-line",
        )}
      >
        {checked && <span className="size-2.5 rounded-full bg-cobalt" />}
      </span>
      <span className="flex flex-col">
        <span className={cn("text-[15px]", checked && "font-medium")}>{label}</span>
        {hint && <span className="text-sm text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Breakdown({ breakdown }: { breakdown: TimeBreakdown }) {
  const { t } = useT();
  const rows = [
    { label: t("route.viewing"), value: breakdown.viewing },
    { label: t("route.walking"), value: breakdown.walking },
    { label: t("route.buffer"), value: breakdown.buffer },
  ];
  return (
    <dl className="grid grid-cols-3 gap-2">
      {rows.map((r) => (
        <div key={r.label} className="rounded-[10px] bg-frame px-3 py-2.5">
          <dt className="text-sm text-ink-muted">{r.label}</dt>
          <dd className="text-[17px] font-medium tabular-nums">
            {t("common.minutes", { n: r.value })}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StatusPill({ status }: { status: "planned" | "visited" | "skipped" }) {
  const { t } = useT();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        status === "visited" && "bg-success/10 text-success",
        status === "skipped" && "bg-frame text-ink-muted line-through decoration-1",
        status === "planned" && "bg-frame text-ink-muted",
      )}
    >
      {status === "visited" && <Check aria-hidden className="size-3" />}
      {t(`route.status.${status}`)}
    </span>
  );
}
