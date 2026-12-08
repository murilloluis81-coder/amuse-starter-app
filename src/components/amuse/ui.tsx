import { Check, ChevronRight, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import type { TimeBreakdown } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1280px] px-5 py-8 md:px-12 md:py-12", className)}>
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
      className="mx-auto flex max-w-md flex-col items-center px-2 py-12 text-center"
    >
      {icon && (
        <div
          className={cn(
            "mb-4 [&_svg]:size-7",
            tone === "warning" ? "text-danger" : "text-ink-muted",
          )}
        >
          {icon}
        </div>
      )}
      <h2 className="text-[24px] leading-[1.2]">{title}</h2>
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

/** Compact text-led filter control: selected tint, cobalt text and a checkmark. */
export function ChoiceChip({
  selected,
  onToggle,
  children,
  disabled,
}: {
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-[6px] border px-4 text-[15px] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-cobalt bg-cobalt-soft font-medium text-cobalt"
          : "border-control-line bg-canvas text-ink hover:border-ink",
      )}
    >
      {selected && <Check aria-hidden className="size-4" />}
      {children}
    </button>
  );
}

/** Large single-choice row (radio). */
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
        "flex min-h-14 cursor-pointer items-center gap-3 rounded-[6px] border px-4 py-3 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt",
        checked ? "border-cobalt bg-cobalt-soft" : "border-control-line bg-canvas hover:border-ink",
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
        <span className={cn("text-[16px]", checked && "font-bold text-cobalt")}>{label}</span>
        {hint && <span className="text-[14px] text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** Large text-led navigation row with icon (first entry, venue picker). */
export function SelectRow({
  icon,
  title,
  hint,
  onClick,
  meta,
  disabled,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  meta?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex w-full items-center gap-4 border-b border-line py-5 text-left disabled:cursor-not-allowed"
    >
      {icon && <span className="text-ink [&_svg]:size-6">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[20px] font-bold leading-[1.25] tracking-[-0.02em] group-enabled:group-hover:text-cobalt">
          {title}
        </span>
        {hint && <span className="mt-0.5 block text-[15px] text-ink-muted">{hint}</span>}
        {meta}
      </span>
      {!disabled && <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />}
    </button>
  );
}

/** Visit statistic: large number, small explicit label. */
export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div>
      <dd className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] tabular-nums md:text-[32px]">
        {value}
      </dd>
      <dt className="mt-1 text-[13px] text-ink-muted">{label}</dt>
    </div>
  );
}

export function Breakdown({ breakdown }: { breakdown: TimeBreakdown }) {
  const { t } = useT();
  const rows = [
    { label: t("visit.viewing"), value: breakdown.viewing },
    { label: t("visit.walking"), value: breakdown.walkingKnown ? breakdown.walking : null },
    { label: t("visit.buffer"), value: breakdown.buffer },
  ];
  return (
    <dl className="grid grid-cols-3 gap-4 border-y border-line py-4">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col-reverse">
          <dt className="text-[13px] text-ink-muted">{r.label}</dt>
          <dd className="text-[20px] font-bold tabular-nums">
            {r.value === null ? (
              <span className="text-[15px] font-medium text-ink-muted">
                {t("visit.notIncluded")}
              </span>
            ) : (
              t("common.minutes", { n: r.value })
            )}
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
        "inline-flex items-center gap-1 text-[13px] font-medium",
        status === "visited" && "text-success",
        status === "skipped" && "text-ink-muted line-through decoration-1",
        status === "planned" && "text-ink-muted",
      )}
    >
      {status === "visited" && <Check aria-hidden className="size-3.5" />}
      {t(`status.${status}`)}
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[13px] font-medium text-ink-muted">{children}</p>;
}
