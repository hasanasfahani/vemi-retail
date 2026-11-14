"use client";

import { Popover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { cx } from "./cx";
import Icon from "./Icon";
import { usePortalContainer } from "./Surface";

/**
 * A click-to-open explanation: "how this is measured", "why this band".
 * Opens on click (and Enter or Space), closes on Escape or a click
 * elsewhere, returns focus to the button, and stays inside the viewport
 * on whichever side has room (base-ui positions it; this used to be two
 * hand-written copies of "which side has room").
 */
export function InfoPopover({
  label = "How this is measured", title, align = "end", children, className,
}: {
  /** Names the button for a screen reader ("How availability is measured"). */
  label?: string;
  /** Optional mono heading inside the panel. */
  title?: ReactNode;
  align?: "start" | "end";
  children: ReactNode;
  className?: string;
}) {
  const container = usePortalContainer();
  return (
    <Popover.Root>
      <Popover.Trigger
        className={cx("vm-infobtn", className)}
        aria-label={label}
        title={label}
        /* The button sits on cards that are clickable as a whole; the
           click is the explanation's, not the card's. */
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <Icon name="info" size={16} />
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Positioner className="vm-positioner" side="bottom" align={align} sideOffset={8} collisionPadding={8}>
          {/* Without a title the panel takes the button's name, so a
              screen reader announces what it opened, not just "dialog". */}
          <Popover.Popup className="vm-pop" aria-label={title ? undefined : label}>
            {title && <Popover.Title className="vm-pop__label">{title}</Popover.Title>}
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
