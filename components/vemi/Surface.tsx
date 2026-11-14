"use client";

/* A token scope that popups can reach.

   The client portal restates the brand tokens under
   `[data-surface="portal"]`: universal status colours, a neutral frame.
   base-ui renders every popup (popover, select, dialog, drawer) in a
   portal, and by default that portal goes to <body>, outside the scope,
   where the same `var(--vm-*)` resolves to the website's values. A
   "Needs attention" explanation would then draw its marks in the wrong
   colours.

   So the scope element is also the portal container: popups opened
   inside it are mounted at its end, still inside the scope. The kit's
   overlays read the container from here; outside a Surface they fall
   back to <body>, which is right for the website. */

import { createContext, useContext, useState, type ReactNode } from "react";

const PortalContainer = createContext<HTMLElement | null>(null);

export function Surface({
  name,
  className,
  children,
}: {
  /** The token scope, e.g. "portal". */
  name: string;
  className?: string;
  children: ReactNode;
}) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setElement} data-surface={name} className={className}>
      <PortalContainer.Provider value={element}>{children}</PortalContainer.Provider>
    </div>
  );
}

/** Where this component's popups should mount; undefined means <body>. */
export function usePortalContainer(): HTMLElement | undefined {
  return useContext(PortalContainer) ?? undefined;
}
