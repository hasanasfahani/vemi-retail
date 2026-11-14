"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { useRef, type ReactNode } from "react";
import { panelFocus } from "./Dialog";
import Icon from "./Icon";
import { usePortalContainer } from "./Surface";

/**
 * Right-hand slide-over: detail without losing your place. Paper header
 * band (an optional mono eyebrow such as an outlet code, then the h2
 * name), scrolling body, optional footer.
 *
 * A base-ui Dialog drawn as a side panel: Escape and the scrim close it,
 * the page behind stops scrolling, focus moves in, stays in, and returns
 * to what opened it.
 */
export function Drawer({
  open, onClose, title, eyebrow, subtitle, badge, footer, width = 480, children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  width?: number;
  children: ReactNode;
}) {
  const container = usePortalContainer();
  const panel = useRef<HTMLDivElement>(null);

  return (
    <Base.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Base.Portal container={container}>
        <Base.Backdrop className="vm-scrim" />
        <Base.Popup
          ref={panel}
          initialFocus={() => panelFocus(panel.current)}
          className="vm-drawer"
          style={{ width: `min(${width}px, 100vw)` }}
        >
          <header className="vm-drawer__head">
            <div className="min-w-0">
              {eyebrow && <div className="vm-label mb-1">{eyebrow}</div>}
              <Base.Title className="vm-drawer__title">{title}</Base.Title>
              {subtitle && <Base.Description className="vm-drawer__sub">{subtitle}</Base.Description>}
              {badge && <div className="mt-2">{badge}</div>}
            </div>
            <Base.Close className="vm-iconbtn" aria-label="Close panel">
              <Icon name="close" />
            </Base.Close>
          </header>
          <div className="vm-drawer__body">{children}</div>
          {footer && <footer className="vm-drawer__foot">{footer}</footer>}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
