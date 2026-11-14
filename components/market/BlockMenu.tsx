"use client";

/* Everything you can do to one block, behind one control.

   A block carries a lot of possible actions — scope, rename, duplicate,
   move, remove — and putting them on the card would give every panel a
   toolbar competing with the figure it is meant to be showing. One
   control, opened deliberately.

   MOVE UP AND MOVE DOWN ARE NOT A FALLBACK. Dragging is the fast path
   for reordering and it is unusable from a keyboard, so the same
   operation lives here where it can be reached by tab and Enter.

   A base-ui Popover: Escape and a click elsewhere close it, focus
   returns to the button, and the scope pane's Dropdowns (popups of
   their own, mounted elsewhere in the page) count as inside it. The
   hand-built version closed itself whenever one of their options was
   picked. */

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { usePortalContainer } from "@/components/vemi/Surface";
import Dropdown from "./Dropdown";
import { months } from "@/lib/market";
import { FILTER_KEYS, FILTER_META, type FilterKey } from "@/lib/market/filters";
import { FILTER_OPTIONS } from "@/lib/market/filterOptions";
import { hasScope, type BlockScope, type ReportBlock } from "@/lib/market/reports";
import type { BlockDef } from "@/lib/market/reportBlocks";

export default function BlockMenu({
  block,
  def,
  index,
  total,
  onScope,
  onTitle,
  onMove,
  onDuplicate,
  onRemove,
  onDownload,
}: {
  block: ReportBlock;
  def: BlockDef;
  index: number;
  total: number;
  onScope: (scope: BlockScope) => void;
  onTitle: (title: string | undefined) => void;
  onMove: (to: number) => void;
  onDuplicate: () => void;
  /* Absent where the block has no tabular form worth writing. The
     control is then absent too, rather than present and producing an
     empty file. */
  onDownload?: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pane, setPane] = useState<"menu" | "scope" | "rename">("menu");
  const [draft, setDraft] = useState(block.title ?? def.label);
  const container = usePortalContainer();

  const scope = block.scope ?? {};

  /* A block that compares brands cannot honour a brand or SKU filter,
     so those controls are absent rather than present and ignored. */
  const keys: FilterKey[] = def.ignoresBrandFilter
    ? FILTER_KEYS.filter((k) => k !== "brands" && k !== "skus")
    : [...FILTER_KEYS];

  const toggle = (key: FilterKey, value: string) => {
    const held = scope[key] ?? [];
    const next = held.includes(value) ? held.filter((v) => v !== value) : [...held, value];
    onScope({ ...scope, [key]: next });
  };

  const item =
    "flex w-full items-center justify-between gap-3 rounded-sm px-2 py-[6px] text-left text-sm text-text transition-colors hover:bg-bg disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setPane("menu");
        setOpen(next);
      }}
    >
      <Popover.Trigger
        aria-label={`Settings for ${block.title ?? def.label}`}
        title="Block settings"
        className="flex h-6 w-6 items-center justify-center rounded-sm text-text-muted transition-colors hover:bg-bg hover:text-text"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
          <circle cx="8" cy="3.5" r="1.3" />
          <circle cx="8" cy="8" r="1.3" />
          <circle cx="8" cy="12.5" r="1.3" />
        </svg>
      </Popover.Trigger>

      <Popover.Portal container={container}>
        <Popover.Positioner className="vm-positioner" side="bottom" align="end" sideOffset={4} collisionPadding={8}>
        <Popover.Popup className="vm-float w-[248px] rounded-md border border-line bg-surface p-1 text-left shadow-[var(--vm-shadow-overlay)] outline-none">
          {pane === "menu" && (
            <>
              <button type="button" className={item} onClick={() => setPane("scope")}>
                Scope
                <span className="mono text-xs text-text-muted">
                  {hasScope(block.scope) ? "its own" : "the page"}
                </span>
              </button>
              <button type="button" className={item} onClick={() => setPane("rename")}>
                Rename
              </button>
              <button type="button" className={item} onClick={() => { onDuplicate(); setOpen(false); }}>
                Duplicate
              </button>
              {onDownload && (
                <button type="button" className={item} onClick={() => { onDownload(); setOpen(false); }}>
                  Download CSV
                </button>
              )}
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                className={item}
                disabled={index === 0}
                onClick={() => onMove(index - 1)}
              >
                Move up
              </button>
              <button
                type="button"
                className={item}
                disabled={index >= total - 1}
                onClick={() => onMove(index + 1)}
              >
                Move down
              </button>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                className={`${item} text-text`}
                onClick={() => { onRemove(); setOpen(false); }}
              >
                Remove
              </button>
            </>
          )}

          {pane === "scope" && (
            <div className="flex flex-col gap-2 p-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className=" uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
                  This block only
                </span>
                <button
                  type="button"
                  onClick={() => setPane("menu")}
                  className="text-xs font-semibold text-text-muted hover:text-text"
                >
                  Back
                </button>
              </div>
              <p className="text-xs leading-snug text-text-muted">
                Leave a control empty and this block follows the filters at the top of the page.
              </p>

              <Dropdown
                label="Period"
                summary={
                  scope.month
                    ? months.find((m) => m.id === scope.month)?.label ?? scope.month
                    : "Follow the page"
                }
                active={Boolean(scope.month)}
                single
                selected={scope.month ? [scope.month] : []}
                options={[
                  { value: "", label: "Follow the page" },
                  ...months.map((m) => ({ value: m.id, label: m.label })),
                ]}
                onToggle={(value) => onScope({ ...scope, month: value || undefined })}
              />

              {keys.map((key) => (
                <Dropdown
                  key={key}
                  label={FILTER_META[key].label}
                  summary={
                    scope[key]?.length
                      ? `${scope[key]!.length} selected`
                      : "Follow the page"
                  }
                  active={Boolean(scope[key]?.length)}
                  selected={scope[key] ?? []}
                  options={FILTER_OPTIONS[key]}
                  onToggle={(value) => toggle(key, value)}
                />
              ))}

              {def.ignoresBrandFilter && (
                <p className="text-xs leading-snug text-text-muted">
                  This block compares every brand, so it has no brand or SKU control — a comparison
                  with five of six brands removed is not a comparison.
                </p>
              )}

              {hasScope(block.scope) && (
                <button
                  type="button"
                  onClick={() => onScope({})}
                  className="vm-btn vm-btn--secondary vm-btn--sm"
                >
                  Follow the page again
                </button>
              )}
            </div>
          )}

          {pane === "rename" && (
            <div className="flex flex-col gap-2 p-1.5">
              <span className=" uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
                What this block is here to say
              </span>
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onTitle(draft === def.label ? undefined : draft);
                    setOpen(false);
                  }
                }}
                className="w-full rounded-md border border-line-strong px-2 py-1 text-sm outline-none focus:border-primary"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onTitle(draft === def.label ? undefined : draft);
                    setOpen(false);
                  }}
                  className="vm-btn vm-btn--primary vm-btn--sm"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => { setDraft(def.label); onTitle(undefined); setOpen(false); }}
                  className="vm-btn vm-btn--secondary vm-btn--sm"
                >
                  Use the default
                </button>
              </div>
            </div>
          )}
        </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
