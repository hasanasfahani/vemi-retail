"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { useRef, type ReactNode } from "react";
import { cx } from "./cx";
import Icon from "./Icon";
import { usePortalContainer } from "./Surface";

/**
 * Centered modal. Surface, radius 16, overlay shadow, Ink scrim, title
 * 22/600, actions bottom-end. Pass `title` for the standard header, or
 * `labelledBy` when the body draws its own heading.
 *
 * On base-ui Dialog: Escape and a click outside close it, the page
 * behind stops scrolling, focus moves in, stays in, and returns to
 * whatever opened it.
 */
export function Dialog({
  open, onClose, title, description, footer, labelledBy, width = 560, className, children,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  labelledBy?: string;
  /** Max width in px; null leaves it to a className such as max-w-4xl. */
  width?: number | null;
  className?: string;
  children: ReactNode;
}) {
  const container = usePortalContainer();
  const panel = useRef<HTMLDivElement>(null);

  return (
    <Base.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Base.Portal container={container}>
        <Base.Backdrop className="vm-scrim" />
        {/* The viewport is the scrolling area around the panel and sits
            over the scrim, so base-ui counts a click on it as inside.
            A click on the empty area beside the panel still closes, without
            first blurring the panel, so focus returns to the opener. */}
        <Base.Viewport
          className="vm-dialog-wrap"
          onMouseDown={(e) => {
            if (e.target !== e.currentTarget) return;
            e.preventDefault();
            onClose();
          }}
        >
          <Base.Popup
            ref={panel}
            initialFocus={() => panelFocus(panel.current)}
            /* With a title, base-ui names the panel from it; an explicit
               undefined here would erase that, so pass only the override. */
            {...(title ? {} : { "aria-labelledby": labelledBy })}
            className={cx("vm-dialog", className)}
            style={width ? { maxWidth: width } : undefined}
          >
            {title ? (
              <div className="vm-dialog__head">
                <div className="min-w-0">
                  <Base.Title className="vm-dialog__title">{title}</Base.Title>
                  {description && <Base.Description className="vm-dialog__desc">{description}</Base.Description>}
                </div>
                <Base.Close className="vm-iconbtn -me-2 -mt-2" aria-label="Close">
                  <Icon name="close" />
                </Base.Close>
              </div>
            ) : (
              <Base.Close className="vm-iconbtn absolute end-2 top-2 z-10" aria-label="Close">
                <Icon name="close" />
              </Base.Close>
            )}
            {title ? <div className="vm-dialog__body">{children}</div> : children}
            {footer && <div className="vm-dialog__foot">{footer}</div>}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}

/* Where focus lands when a dialog or drawer opens: on the panel itself,
   so a screen reader starts at the title and Tab starts at the top,
   rather than on the close button (base-ui's default, the first thing
   that takes focus). A field the content focused for itself keeps it. */
export function panelFocus(panel: HTMLElement | null): HTMLElement | boolean {
  if (!panel) return true;
  return panel.contains(document.activeElement) ? false : panel;
}
