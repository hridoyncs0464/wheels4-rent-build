"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function splitSeconds(total: number) {
  const safe = Math.max(0, Math.floor(total));
  return {
    hours: Math.floor(safe / 3600),
    minutes: Math.floor((safe % 3600) / 60),
    seconds: safe % 60,
  };
}

export function useCountdown(initialSeconds: number) {
  const [remaining, setRemaining] = useState(Math.max(0, initialSeconds));

  useEffect(() => {
    if (initialSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [initialSeconds]);

  return remaining;
}

/** "01h 42m" for labels, "01:42:00" for the checkout banner. */
export function formatCountdown(seconds: number, style: "short" | "clock" = "short") {
  const { hours, minutes, seconds: secs } = splitSeconds(seconds);
  const pad = (value: number) => String(value).padStart(2, "0");
  if (style === "clock") return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
  return `${pad(hours)}h ${pad(minutes)}m`;
}

export function PayCountdown({
  initialSeconds,
  className,
}: {
  initialSeconds: number;
  className?: string;
}) {
  const remaining = useCountdown(initialSeconds);
  const expired = remaining <= 0;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-sm font-medium",
        expired ? "bg-error-container text-on-error-container" : "bg-lime text-on-lime",
        className,
      )}
    >
      <Clock className="size-4" aria-hidden="true" />
      <span className="tabular-nums">
        {expired ? "Payment window closed" : `Pay in ${formatCountdown(remaining)}`}
      </span>
    </span>
  );
}
