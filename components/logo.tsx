import Link from "next/link";
import { Bike } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Wheels4Rent home"
      className={cn(
        "inline-flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        tone === "light"
          ? "focus-visible:ring-lime focus-visible:ring-offset-navy"
          : "focus-visible:ring-navy focus-visible:ring-offset-page",
        className,
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
        <Bike className="size-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "font-display text-title-lg font-semibold tracking-tight",
          tone === "light" ? "text-on-navy" : "text-navy",
        )}
      >
        Wheels4Rent
      </span>
    </Link>
  );
}
