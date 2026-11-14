"use client";

/* The block catalogue, as a drawer.

   CLICK APPENDS, AND THE DRAWER STAYS OPEN. The brief had the reader
   drag a chart onto the page; dragging is the more expensive thing to
   build, the slower thing to use and unusable from a keyboard. It is
   also solving the wrong problem — when ADDING, nobody has an opinion
   about position yet. Dragging earns its keep when reordering, which is
   where it lives. Staying open means four blocks is four clicks rather
   than four round trips. */

import { useMemo, useRef, useState } from "react";
import Drawer from "./ui/Drawer";
import BlockShapeGlyph from "./BlockShapeGlyph";
import {
  BLOCKS, BLOCK_GROUPS, BLOCK_GROUP_LABEL, BLOCK_BY_ID, blocksInGroup, type BlockDef,
} from "@/lib/market/reportBlocks";

export default function BlockPicker({
  open,
  onClose,
  onAdd,
  counts,
  familiar,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (block: BlockDef) => void;
  /* Block ids this reader already uses across their reports, most used
     first. Not a stored "recently used" list — the reports themselves
     already say what someone reaches for, and a second list to keep in
     step with them would eventually disagree. */
  familiar?: string[];
  /* How many times each block is already on the report. Shown, not
     used to disable: the same chart at two scopes side by side is a
     legitimate report and the commonest reason to want per-block
     scope at all. */
  counts: Record<string, number>;
}) {
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);

  const matches = (block: BlockDef, q: string) =>
    !q ||
    block.label.toLowerCase().includes(q) ||
    block.description.toLowerCase().includes(q);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const used = (familiar ?? [])
      .map((id) => BLOCK_BY_ID.get(id))
      .filter((b): b is BlockDef => Boolean(b) && matches(b!, q))
      .slice(0, 4);

    const rest = BLOCK_GROUPS.map((group) => ({
      label: BLOCK_GROUP_LABEL[group],
      blocks: blocksInGroup(group).filter((block) => matches(block, q)),
    })).filter((row) => row.blocks.length > 0);

    return used.length ? [{ label: "You use these", blocks: used }, ...rest] : rest;
  }, [query, familiar]);

  /* Arrow keys walk the list from the search field, so the whole
     picker is reachable without a mouse. Enter on a focused entry adds
     it — the browser does that for free once focus is on the button. */
  const step = (from: HTMLElement | null, delta: number) => {
    const buttons = [...(list.current?.querySelectorAll<HTMLButtonElement>("button[data-block]") ?? [])];
    if (!buttons.length) return;
    const at = from ? buttons.indexOf(from as HTMLButtonElement) : -1;
    const next = buttons[Math.max(0, Math.min(buttons.length - 1, at + delta))] ?? buttons[0];
    next.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    step(document.activeElement as HTMLElement, e.key === "ArrowDown" ? 1 : -1);
  };

  /* Always rendered, so base-ui sees open go false → true and plays the
     drawer's entry (a drawer mounted already open just appears). */
  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={420}
      title="Add a block"
      subtitle={`${BLOCKS.length} to choose from — click to add, keep clicking to add more`}
    >
      <div className="flex flex-col gap-4" ref={list} onKeyDown={onKey}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a block…"
          className="w-full rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-sm text-text outline-none placeholder:text-text-muted focus:border-primary"
        />

        {groups.length === 0 && (
          <p className="text-sm text-text-muted">Nothing matches “{query}”.</p>
        )}

        {groups.map(({ label, blocks }) => (
          <section key={label}>
            <h3 className="mb-1.5 uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
              {label}
            </h3>
            <ul className="flex flex-col gap-1">
              {blocks.map((block) => (
                <li key={block.id}>
                  <button
                    type="button"
                    data-block={block.id}
                    onClick={() => onAdd(block)}
                    className="flex w-full items-start gap-2.5 rounded-md border border-line bg-surface px-2.5 py-2 text-left transition-colors hover:border-primary hover:bg-primary-tint focus:border-primary focus:outline-none"
                  >
                    <BlockShapeGlyph shape={block.shape} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-text">
                        {block.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-text-muted">
                        {block.description}
                      </span>
                    </span>
                    {counts[block.id] > 0 && (
                      <span className="mono shrink-0 rounded-full bg-bg px-1.5 py-[1px] text-xs text-text-muted">
                        ×{counts[block.id]}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Drawer>
  );
}
