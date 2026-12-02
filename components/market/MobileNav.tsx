"use client";

/* The rail, below the desktop breakpoint.

   Under 1024px the sidebar is hidden, and before this there was no
   other way to move between pages on a phone. The brand's layout rule:
   navigation collapses into a 44px menu button. It opens the same five
   groups in a drawer, keeps the active filters on every link (like
   the rail), and closes itself on navigation. */

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { NAV } from "@/lib/market/nav";
import Icon from "@/components/vemi/Icon";
import { IconButton } from "@/components/vemi/Button";
import { Drawer } from "@/components/vemi/Drawer";
import { Logo } from "@/components/vemi/Logo";
import { useRole } from "@/components/portal/useRole";

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const params = useSearchParams();
  const qs = params.toString();
  const withFilters = (href: string) => (qs ? `${href}?${qs}` : href);
  const visitor = useRole() === "visitor";

  return (
    <span className="lg:hidden">
      <IconButton label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="-ml-3">
        <Icon name="menu" />
      </IconButton>
      <Drawer open={open} onClose={() => setOpen(false)} title={<Logo height={22} title="Vemi" />} width={320}>
        <nav aria-label="Sections" className="-mx-3 -mt-2">
          {NAV.map((group, i) => (
            <div key={group.label} className={i > 0 ? "mt-5" : undefined}>
              <div className="px-3.5 pb-1 text-xs font-medium text-text-muted">{group.label}</div>
              {group.items.map((item) => {
                const active = pathname === item.href;
                if (item.locked) {
                  return (
                    <div key={item.href} aria-disabled="true" className="flex min-h-11 items-center gap-3 px-3.5 text-[15px] font-medium text-text-muted">
                      <Icon name={item.icon} className="h-[18px] w-[18px] text-line-strong" />
                      {item.label}
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium">
                        <Icon name="lock" size={16} className="h-3 w-3" />
                        Soon
                      </span>
                    </div>
                  );
                }
                /* Outside a visitor's plan: padlocked, as in the rail
                   (docs/PORTAL-UX-PLAN.md J7). */
                const outside = visitor && item.fullPlan;
                return (
                  <Link
                    key={item.href}
                    href={withFilters(item.href)}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`mb-1 flex min-h-11 items-center gap-3 rounded-full px-3.5 text-[15px] ${
                      active
                        ? "bg-primary-tint font-semibold text-text"
                        : `font-medium hover:bg-track ${outside ? "text-text-muted" : "text-text-body"}`
                    }`}
                  >
                    <Icon name={item.icon} className={`h-[18px] w-[18px] ${active ? "text-primary" : "text-text-muted"}`} />
                    {item.label}
                    {outside && (
                      <>
                        <Icon name="lock" size={16} className="ml-auto shrink-0 text-text-muted" />
                        <span className="sr-only">, not in your plan</span>
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </Drawer>
    </span>
  );
}
