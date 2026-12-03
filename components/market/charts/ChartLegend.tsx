/* Identity is never colour alone: any chart with two or more series
   carries this, mark and name together, in series order. A single-
   series chart takes no legend; its title already names it.

   v2.0, as on the approved trial (D15 in docs/BRAND-V2-REVIEW-PLAN.md):
   under the chart, centred, each name in its series colour after a
   short line or a dot. Where a series colour is too faint to read as
   text, the name takes its darker twin: Data Blue → --vm-chart-1-text,
   the "Others" grey → Slate, a violet comparison → Violet 700. */

const TEXT_TWIN: Record<string, string> = {
  "var(--vm-chart-1)": "var(--vm-chart-1-text)",
  "var(--vm-portfolio-1)": "var(--vm-chart-1-text)",
  "var(--vm-portfolio-2)": "var(--vm-chart-1-text)",
  "var(--vm-portfolio-3)": "var(--vm-chart-1-text)",
  "var(--vm-portfolio-4)": "var(--vm-chart-1-text)",
  "var(--vm-chart-3)": "var(--vm-chart-3-text)",
  "var(--vm-primary)": "var(--vm-primary-text)",
  "var(--vm-text-muted)": "var(--vm-text-muted)",
};

export const textTwin = (color: string) => TEXT_TWIN[color] ?? "var(--vm-text)";

export default function ChartLegend({
  items,
}: {
  items: { id: string; name: string; color: string; dashed?: boolean; outline?: string; line?: boolean }[];
}) {
  if (items.length < 2) return null;
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-2 text-[13.5px] font-semibold" style={{ color: textTwin(item.color) }}>
          {item.dashed || item.line ? (
            <svg width="16" height="4" aria-hidden className="shrink-0">
              <line
                x1="1" y1="2" x2="15" y2="2"
                stroke={item.color} strokeWidth="3" strokeLinecap="round"
                strokeDasharray={item.dashed ? "3.5 3.5" : undefined}
              />
            </svg>
          ) : (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: item.color, boxShadow: item.outline ? `inset 0 0 0 1.5px ${item.outline}` : undefined }}
              aria-hidden
            />
          )}
          {item.name}
        </li>
      ))}
    </ul>
  );
}
