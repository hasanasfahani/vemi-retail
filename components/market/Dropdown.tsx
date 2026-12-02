"use client";

/* The one filter control, multi- or single-select.

   Closed, it states its own state — "All governorates", "Baghdad", "3
   selected" — because that is what a reader needs when they open a
   filtered link somebody sent them. The detail belongs behind a click:
   six filters rendered open would be a permanent block of furniture
   above every page.

   A base-ui Select: arrow keys move through the options, typing jumps
   to one, Enter or Space picks it, Escape closes, and the list stays
   inside the viewport. The hand-built version declared a listbox and
   supported none of that from the keyboard. */

import { Select } from "@base-ui/react/select";
import Icon from "@/components/vemi/Icon";
import { usePortalContainer } from "@/components/vemi/Surface";

type Option = { value: string; label: string };

export default function Dropdown({
  label,
  summary,
  active,
  options,
  selected,
  onToggle,
  single,
  block,
  size = "md",
  inlineLabel = true,
  emphasis,
}: {
  label: string;
  summary: string;
  active: boolean;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
  single?: boolean;
  /* Full width, for a field in a form rather than a filter in a bar. */
  block?: boolean;
  /* `sm` (36px) inside a card's toolbar or a table's filter row; `md`
     (44px) in the page's filter bar and in forms. */
  size?: "md" | "sm";
  /* Off where the label is already printed beside the control (a table
     facet's "GOVERNORATE"), so it is not said twice once a value is
     picked. It still names the control for a screen reader. */
  inlineLabel?: boolean;
  /* The page's main control (the period): filled Ink (BRAND.md §6). */
  emphasis?: boolean;
}) {
  const container = usePortalContainer();

  /* v2.0 pills (BRAND.md §6). Where the control sits decides its fill:
     a form field is a white box with a Line outline; the page's filter
     row is white pills lifted off the ground; a card's toolbar uses Haze
     pills, since a white pill would vanish on a white card. A chosen
     value turns the pill Violet 100. */
  const look = block
    ? `h-11 w-full justify-between rounded-[14px] border border-line-strong bg-surface px-3 text-text hover:border-text-muted ${active ? "font-semibold" : ""}`
    : emphasis
      ? "h-10 max-w-[260px] rounded-full bg-text px-4 font-medium text-surface"
      : size === "sm"
        ? `h-9 max-w-[260px] rounded-full px-3.5 font-medium text-text ${active ? "bg-primary-tint" : "bg-panel hover:bg-panel-2"}`
        : `h-10 max-w-[260px] rounded-full px-4 font-medium text-text ${active ? "bg-primary-tint" : "bg-surface shadow-pill hover:bg-primary-softer"}`;

  const trigger = (
    <Select.Trigger
      aria-label={`${label}: ${summary}`}
      className={`group flex items-center gap-2 text-left text-sm transition-[color,background-color,border-color,scale] duration-150 ease-[var(--vm-ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 ${look}`}
    >
      {emphasis && <Icon name="calendar" size={16} className="h-[15px] w-[15px] shrink-0 opacity-75" />}
      {/* The default summaries name themselves ("All governorates"); the
          label joins once a specific value is chosen ("Governorate Basra"). */}
      {active && inlineLabel && !emphasis && !block && (
        <span className="shrink-0 text-[13px] font-semibold text-primary-text">{label}</span>
      )}
      <span className="min-w-0 truncate">{summary}</span>
      <span className={`shrink-0 group-data-[popup-open]:rotate-180 ${emphasis ? "opacity-75" : "text-text-muted"}`}>
        <Icon name="chevron-down" size={16} />
      </span>
    </Select.Trigger>
  );

  const list = (
    <Select.Portal container={container}>
      <Select.Positioner
        className="vm-positioner"
        alignItemWithTrigger={false}
        side="bottom"
        align="start"
        sideOffset={4}
        collisionPadding={8}
      >
        <Select.Popup className={`vm-float max-h-[min(320px,var(--available-height))] ${block ? "w-[var(--anchor-width)]" : "w-[248px]"} overflow-y-auto rounded-2xl bg-surface p-1.5 shadow-[var(--vm-shadow-overlay)] outline-none`}>
          {options.map((option) => {
            const on = selected.includes(option.value);
            return (
              <Select.Item
                key={option.value}
                value={option.value}
                className={`flex min-h-9 w-full cursor-default items-center gap-2 rounded-[12px] px-2.5 text-left text-sm text-text outline-none data-[highlighted]:bg-track ${
                  on ? "font-semibold" : ""
                }`}
              >
                {!single && (
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                      on ? "border-primary bg-primary" : "border-line-strong bg-surface"
                    }`}
                    aria-hidden
                  >
                    {on && (
                      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2.5 6.2 5 8.5l4.5-5" />
                      </svg>
                    )}
                  </span>
                )}
                <Select.ItemText className="min-w-0 truncate">{option.label}</Select.ItemText>
                {single && on && (
                  <svg viewBox="0 0 12 12" className="ml-auto h-3 w-3 shrink-0 text-primary-text" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M2.5 6.2 5 8.5l4.5-5" />
                  </svg>
                )}
              </Select.Item>
            );
          })}
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  );

  if (single) {
    return (
      <Select.Root
        value={selected[0] ?? null}
        onValueChange={(next) => {
          if (typeof next === "string" && next !== selected[0]) onToggle(next);
        }}
      >
        {trigger}
        {list}
      </Select.Root>
    );
  }

  /* The callers own the value as a list of toggles, so the new list is
     read back as the one value that changed. */
  return (
    <Select.Root
      multiple
      value={selected}
      onValueChange={(next) => {
        const added = next.find((v) => !selected.includes(v));
        const removed = selected.find((v) => !next.includes(v));
        const changed = added ?? removed;
        if (changed !== undefined) onToggle(changed);
      }}
    >
      {trigger}
      {list}
    </Select.Root>
  );
}
