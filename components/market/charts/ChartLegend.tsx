/* Identity is never colour alone: any chart with two or more series
   carries this, mark and name together, in series order. A single-
   series chart takes no legend; its title already names it.

   v2.0 (BRAND.md §7): a short line for a line series, a dot for an
   area or bar, then the name in Ink. The guide draws names in the
   series colour, but data blue as text is 4.2:1 on white, so the
   colour stays on the mark. */

export default function ChartLegend({
  items,
}: {
  items: { id: string; name: string; color: string; dashed?: boolean; outline?: string; line?: boolean }[];
}) {
  if (items.length < 2) return null;
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-2 text-[13.5px] font-medium text-text">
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
