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
   behind a verdict, which a phone user needs as much as anyone. */

import { Popover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { BAND_COLOR, BAND_EDGE, BAND_LABEL, type Band } from "./health";
import { BandChip } from "@/components/vemi/BandChip";
import type { BandDetail } from "@/lib/market/bandDetail";
import { usePortalContainer } from "@/components/vemi/Surface";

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

  const chip = (
    <BandChip band={band} label={label} size={size} className={detail ? "cursor-help" : undefined}>
      {children}
    </BandChip>
  );

  if (!detail) return chip;

  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={250}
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
          <Popover.Popup className="vm-pop vm-pop--narrow">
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
