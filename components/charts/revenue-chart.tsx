"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { formatBDT } from "@/lib/format";

type TooltipProps = {
  active?: boolean;
  payload?: readonly { name?: string; value?: number | string; dataKey?: string | number }[];
  label?: string | number;
};

function RevenueTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-field bg-navy px-3 py-2 text-label-sm text-on-navy shadow-nav">
      <p className="font-medium text-navy-soft">{label} 2026</p>
      <ul className="mt-1 flex flex-col gap-0.5">
        {payload.map((item) => (
          <li key={String(item.dataKey)} className="flex items-center gap-2 tabular-nums">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: item.dataKey === "gmv" ? "#ffffff" : "#c8f23c" }}
              aria-hidden="true"
            />
            <span className="text-navy-soft">{item.dataKey === "gmv" ? "GMV" : "Commission"}</span>
            <span className="ml-auto font-semibold text-on-navy">
              {formatBDT(Number(item.value ?? 0))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RevenueChart({
  data,
}: {
  data: { month: string; gmv: number; fee: number }[];
}) {
  const summary = data
    .map((entry) => `${entry.month} GMV ${formatBDT(entry.gmv)}, fee ${formatBDT(entry.fee)}`)
    .join("; ");

  return (
    <div
      role="img"
      aria-label={`Grouped bar chart comparing monthly gross booking volume and platform commission, July to December 2026: ${summary}.`}
      className="h-44 w-full sm:h-52"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
          barGap={3}
          barCategoryGap="22%"
        >
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6b7280", fontSize: 11 }}
            dy={6}
          />
          <Tooltip cursor={{ fill: "rgba(20, 27, 45, 0.04)" }} content={<RevenueTooltip />} />
          <Bar
            dataKey="gmv"
            name="GMV"
            fill="#141b2d"
            radius={[5, 5, 5, 5]}
            isAnimationActive={false}
            maxBarSize={18}
          />
          <Bar
            dataKey="fee"
            name="Commission"
            fill="#c8f23c"
            radius={[5, 5, 5, 5]}
            isAnimationActive={false}
            maxBarSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
