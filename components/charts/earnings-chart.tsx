"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { formatBDT } from "@/lib/format";

type TooltipProps = {
  active?: boolean;
  payload?: readonly { value?: number | string }[];
  label?: string | number;
};

function EarningsTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-field bg-navy px-3 py-2 text-label-sm text-on-navy shadow-nav">
      <p className="font-medium text-navy-soft">{label} 2026</p>
      <p className="mt-0.5 font-display text-title-md font-semibold tabular-nums text-lime">
        {formatBDT(Number(payload[0]?.value ?? 0))}
      </p>
    </div>
  );
}

export function EarningsChart({ data }: { data: { month: string; amount: number }[] }) {
  const lastIndex = data.length - 1;
  const summary = data.map((entry) => `${entry.month} ${formatBDT(entry.amount)}`).join(", ");

  return (
    <div
      role="img"
      aria-label={`Bar chart of monthly owner net earnings, July to December 2026: ${summary}. December is highlighted.`}
      className="h-44 w-full sm:h-52"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} barCategoryGap="26%">
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6b7280", fontSize: 11 }}
            dy={6}
          />
          <Tooltip cursor={{ fill: "rgba(20, 27, 45, 0.04)" }} content={<EarningsTooltip />} />
          <Bar dataKey="amount" radius={[6, 6, 6, 6]} isAnimationActive={false} maxBarSize={44}>
            {data.map((entry, index) => (
              <Cell key={entry.month} fill={index === lastIndex ? "#c8f23c" : "#141b2d"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
