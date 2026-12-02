"use client";

/* One tooltip for every recharts surface (BRAND.md §7, v2.0): a white
   card, radius 16, the overlay shadow, the period in bold, then one row
   per series with its dot. The value is Ink whatever the series colour,
   so it stays legible. */

import { LOCALE } from "@/lib/format";
import type { TooltipContentProps } from "recharts";

export type Fmt = (value: number, name: string) => string;

export default function ChartTooltip({
  active, payload, label, format,
}: Partial<TooltipContentProps<number, string>> & { format?: Fmt }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[180px] rounded-2xl bg-surface px-4 py-3 shadow-[var(--vm-shadow-overlay)]">
      {label !== undefined && <p className="mb-1.5 text-sm font-bold text-text">{String(label)}</p>}
      <ul className="flex flex-col gap-1">
        {payload.map((row) => (
          <li key={String(row.dataKey)} className="flex items-center gap-2 text-[13px]">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: row.color }} aria-hidden />
            <span className="text-text-body">{row.name}</span>
            <span className="ml-auto pl-4 font-semibold tabular-nums text-text">
              {format ? format(Number(row.value), String(row.name)) : Number(row.value).toLocaleString(LOCALE)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
