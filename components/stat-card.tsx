import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "light",
  hintTone = "muted",
  valueSize = "md",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "light" | "dark";
  hintTone?: "muted" | "success" | "lime";
  valueSize?: "md" | "lg";
}) {
  const dark = tone === "dark";
  const hintClass = dark
    ? hintTone === "lime"
      ? "text-lime"
      : "text-navy-soft"
    : hintTone === "success"
      ? "text-success"
      : "text-muted";

  return (
    <article
      className={cn(
        "flex h-full min-w-0 flex-col justify-between gap-1 rounded-card p-4 shadow-card",
        dark ? "bg-navy text-on-navy" : "bg-card text-on-card",
      )}
    >
      <span
        className={cn(
          "text-label-sm font-medium",
          dark ? "text-navy-soft" : "text-muted",
        )}
      >
        {label}
      </span>
      <p
        className={cn(
          "font-display font-bold tabular-nums text-balance",
          valueSize === "lg" ? "text-title-lg" : "text-headline-md",
          dark ? "text-on-navy" : "text-navy",
        )}
      >
        {value}
      </p>
      {hint ? (
        <span className={cn("text-pretty text-body-sm tabular-nums", hintClass)}>{hint}</span>
      ) : null}
    </article>
  );
}
