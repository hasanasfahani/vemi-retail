"use client";

/* THE STATUS CHIP, WITH ITS REASONING ATTACHED.

   A chip that says "Needs attention" is a verdict. Hovering it now
   shows how the verdict was reached: the cut-offs, where this figure
   falls against them, what it would take to reach the next band, and —
   where the status is a composite or covers a population — what it is
   made of.

   Hover opens it after a short delay; a click, a tap, Enter or Space
   opens it too, because a panel that only exists on hover is
   unavailable to anyone on a keyboard or a touchscreen. That makes the
   chip a button: it does one thing, show its reasoning, and says so.

   It is a base-ui Popover that opens on hover, not a Tooltip. base-ui
   disables tooltips on touch, and this panel carries the reasoning
   behind a verdict, which a phone user needs as much as anyone.

   The chips share a delay group (below): the first waits before it
   opens, so a pointer crossing a row of cards does not set off a run
   of panels; once one is open, its neighbours open at once. */

import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BAND_COLOR, BAND_EDGE, BAND_LABEL, type Band } from "./health";
import { BandChip } from "@/components/vemi/BandChip";
import type { BandDetail } from "@/lib/market/bandDetail";
import { usePortalContainer } from "@/components/vemi/Surface";

/* ---------- the delay group ----------
   base-ui's Tooltip has a delay group; its Popover does not, so the
   chips keep one here. "Warm" while any chip's panel is open and for a
   moment after the last one closes. A warm group opens on hover with no
   delay and no animation, so moving along a row of chips feels like
   one panel following the pointer. */
const OPEN_DELAY = 400;
const GROUP_GRACE = 300;
let openChips = 0;
let warm = false;
let cooling: number | undefined;
const listeners = new Set<() => void>();

function setWarm(next: boolean) {
  if (warm === next) return;
  warm = next;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const getWarm = () => warm;
const getServerWarm = () => false;

function chipOpened() {
  openChips += 1;
  window.clearTimeout(cooling);
  setWarm(true);
}
function chipClosed() {
  openChips = Math.max(0, openChips - 1);
  if (openChips === 0) cooling = window.setTimeout(() => setWarm(false), GROUP_GRACE);
}

export default function StatusChip({
  band,
  label,
  size = "md",
  detail,
  title,
  children,
}: {
  band: Band;
  label?: string;
  size?: "sm" | "md";
  /* Omit and the chip behaves exactly as a plain badge — there are
     places where the status is the whole story and there is nothing
     further to say. */
  detail?: BandDetail | null;
  title?: string;
  children?: ReactNode;
}) {
  const container = usePortalContainer();
  const groupWarm = useSyncExternalStore(subscribe, getWarm, getServerWarm);
  /* Decided as this panel opens: a panel that opens into a warm group
     appears at once; the first one of a run fades in. */
  const [instant, setInstant] = useState(false);
  const isOpen = useRef(false);
  useEffect(
    () => () => {
      if (isOpen.current) chipClosed();
    },
    []
  );

  const chip = (
    <BandChip band={band} label={label} size={size} className={detail ? "cursor-help" : undefined}>
      {children}
    </BandChip>
  );

  if (!detail) return chip;

  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (open === isOpen.current) return;
        isOpen.current = open;
        if (open) {
          setInstant(warm);
          chipOpened();
        } else {
          chipClosed();
        }
      }}
    >
      <Popover.Trigger
        openOnHover
        delay={groupWarm ? 0 : OPEN_DELAY}
        closeDelay={100}
        className="vm-chipbtn"
        /* Chips sit in clickable rows and cards; a click on the chip
           asks for its reasoning, not for the row's drawer. */
        onClick={(e) => e.stopPropagation()}
      >
        {chip}
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Positioner className="vm-positioner" side="bottom" align="start" sideOffset={8} collisionPadding={8}>
          <Popover.Popup className={instant ? "vm-pop vm-pop--narrow vm-pop--instant" : "vm-pop vm-pop--narrow"}>
            <Popover.Title className="vm-pop__label">{title ?? `Why ${BAND_LABEL[band].toLowerCase()}`}</Popover.Title>
            <p className="text-sm text-text">{detail.lead}</p>

            <ul className="mt-2">
              {detail.rows.map((row) => (
                <li
                  key={row.label}
                  className={`flex items-center gap-2 border-b border-line py-1.5 text-xs last:border-0 ${
                    row.here ? "font-semibold text-text" : "text-text-muted"
                  }`}
                >
                  {row.band && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: BAND_COLOR[row.band], boxShadow: `inset 0 0 0 1px ${BAND_EDGE[row.band]}` }}
                      aria-hidden
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate">{row.label}</span>
                  <span className="mono shrink-0">{row.value}</span>
                  {row.here && <span className="shrink-0 font-mono text-xs text-primary-text">here</span>}
                </li>
              ))}
            </ul>

            {detail.footnote && <p className="mt-2 text-xs text-text-muted">{detail.footnote}</p>}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
