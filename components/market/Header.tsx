"use client";

/* The global header: what you are looking at, what it is narrowed to,
   and how fresh it is.

   The active-filter row is the part that earns its space. A filter
   that persists across pages is a filter someone will forget they set,
   and a page quietly reporting one city while its title says the
   market is the most expensive kind of wrong here. So every active
   filter is named, removable in one click, and a single Clear wipes
   the lot. */

import { useEffect, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import Icon from "@/components/vemi/Icon";
import { Button, IconButton } from "@/components/vemi/Button";
import { BAND_COLOR, BAND_EDGE } from "./ui/health";
import { usePathname } from "next/navigation";
import { titleFor } from "@/lib/market/nav";
import {
  FILTER_KEYS, FILTER_META, activeCount, type FilterKey, type Filters,
} from "@/lib/market/filters";
import { months, contract } from "@/lib/market";
import Dropdown from "./Dropdown";
import MobileNav from "./MobileNav";
import ClientMark from "@/components/portal/ClientMark";
import { usePortalContainer } from "@/components/vemi/Surface";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import { asOf } from "@/lib/market/asOf";
import { FILTER_OPTIONS as OPTIONS, FILTER_VALUE_LABEL as LABEL } from "@/lib/market/filterOptions";


export default function Header({
  filters,
  onChange,
  onClear,
  search,
  onSearch,
  searchPlaceholder = "Search",
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  /* Page-local, deliberately not in the URL. Omit to hide the box. */
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
}) {
  const pathname = usePathname();
  const active = activeCount(filters);

  const toggle = (key: FilterKey, value: string) => {
    const cur = filters[key];
    onChange({
      ...filters,
      [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value],
    });
  };

  /* Past the first screen the filter row folds into one line — what
     the page is narrowed to, and a way back to the controls — so the
     sticky header stops eating a sixth of the viewport.

     On a phone it starts folded: six filters on three rows, under the
     sample banner and the header, filled a third of the first screen
     before the headline (docs/PORTAL-UX-PLAN.md J2). The fold below
     640px is CSS, not a measured width, so the first paint is already
     folded instead of opening and then snapping shut. */
  const [folded, setFolded] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setFolded(window.scrollY > 220);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const showFilters = !folded || pinnedOpen;
  /* Not scrolled past and not opened by hand: the row shows from 640px
     up and the one-line summary below it. */
  const phoneFold = !folded && !pinnedOpen;

  const periodLabel = months.find((m) => m.id === filters.month)?.label ?? "This month";
  const summary = [
    periodLabel,
    ...FILTER_KEYS.map((key) =>
      filters[key].length === 0
        ? `All ${FILTER_META[key].noun}`
        : filters[key].length === 1
          ? LABEL[key](filters[key][0])
          : `${filters[key].length} ${FILTER_META[key].noun}`
    ),
  ].join(" · ");

  return (
    /* v2.0 (BRAND.md §6, §8): the top bar sits on the Mist ground with no
       band of its own. It is sticky, so it keeps the ground behind it and
       draws a Line under itself once the page scrolls beneath. */
    <header className={`sticky top-0 z-30 border-b bg-bg transition-colors ${folded ? "border-line" : "border-transparent"}`}>
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-6">
        <MobileNav />
        {/* The client leads (docs/PORTAL-NEUTRAL-PLAN.md, N5): their
            monogram and name, then where in the portal they are. The page
            name is a label, not the heading: each page opens with its own
            PageHeader h1, written as the decision it supports. */}
        <div className="mr-auto flex min-w-0 items-center gap-3">
          <span className="hidden sm:inline-flex"><ClientMark name={contract.clientShort} size={40} /></span>
          <p className="flex min-w-0 items-baseline gap-2.5">
            <span className="hidden truncate text-[15px] font-semibold leading-5 text-text md:inline">
              {contract.clientShort}
            </span>
            <span className="hidden shrink-0 text-sm font-medium text-text-muted lg:inline">
              {contract.brand} · {contract.country}
            </span>
            <span aria-hidden className="hidden text-line-strong md:inline">/</span>
            <span className="truncate text-[15px] font-semibold leading-5 text-text">{titleFor(pathname)}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {/* How fresh the figures are, once, for every page; left out
              before the cycle's first audit day, when there is nothing
              measured to date. */}
          {contract.daysElapsed > 0 && (
            <span className="hidden xl:inline-flex">
              <ConfidenceBadge level="measured">{`Measured · ${asOf()}`}</ConfidenceBadge>
            </span>
          )}
          {onSearch && (
            <label className="relative hidden md:block">
              <span className="sr-only">{searchPlaceholder}</span>
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                <Icon name="search" size={16} />
              </span>
              <input
                value={search ?? ""}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="vm-input !h-10 w-[220px] !rounded-full !border-transparent !pl-9 !text-sm shadow-pill"
              />
            </label>
          )}

          <Notifications />

          <span
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint text-sm font-semibold text-text"
            title="Commercial Director"
          >
            HA
          </span>
        </div>
      </div>

      {showFilters && (
        <div className={`${phoneFold ? "hidden sm:flex" : "flex"} flex-wrap items-center gap-2 px-4 pb-4 sm:px-6`}>
          <Dropdown
            label="Period"
            summary={periodLabel}
            emphasis
            active={filters.month !== contract.currentMonth}
            options={months.map((m) => ({ value: m.id, label: m.label }))}
            selected={[filters.month]}
            onToggle={(v) => onChange({ ...filters, month: v })}
            single
          />
          {FILTER_KEYS.map((key) => (
            <Dropdown
              key={key}
              label={FILTER_META[key].label}
              summary={
                filters[key].length === 0
                  ? `All ${FILTER_META[key].noun}`
                  : filters[key].length === 1
                    ? LABEL[key](filters[key][0])
                    : `${filters[key].length} selected`
              }
              active={filters[key].length > 0}
              options={OPTIONS[key]}
              selected={filters[key]}
              onToggle={(v) => toggle(key, v)}
            />
          ))}

          <span className="ml-auto flex items-center gap-2">
            {active > 0 && (
              <Button variant="text" onClick={onClear}>
                Reset {active} filter{active === 1 ? "" : "s"}
              </Button>
            )}
            {pinnedOpen && (
              <span className={folded ? undefined : "sm:hidden"}>
                <Button variant="text" onClick={() => setPinnedOpen(false)}>
                  Hide filters
                </Button>
              </span>
            )}
          </span>
        </div>
      )}
      {(!showFilters || phoneFold) && (
        <div className={`${phoneFold ? "flex sm:hidden" : "flex"} min-h-12 items-center gap-3 px-4 pb-3 sm:px-6`}>
          <span className="shrink-0 text-[13px] font-medium text-text-muted">{active > 0 ? `${active} active` : "Showing"}</span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-text">{summary}</span>
          <Button variant="secondary" size="sm" onClick={() => setPinnedOpen(true)}>
            Edit filters
          </Button>
        </div>
      )}

      {/* Active filters, always named. A persisted filter someone has
          forgotten is the most expensive kind of wrong on a page whose
          title says "market". */}
      {showFilters && active > 0 && (
        <div className={`${phoneFold ? "hidden sm:flex" : "flex"} flex-wrap items-center gap-2 px-4 pb-4 sm:px-6`}>
          <span className="text-[13px] font-medium text-text-muted">Showing</span>
          {filters.month !== contract.currentMonth && (
            <Chip
              label={periodLabel}
              onRemove={() => onChange({ ...filters, month: contract.currentMonth })}
            />
          )}
          {FILTER_KEYS.flatMap((key) =>
            filters[key].map((v) => (
              <Chip key={`${key}-${v}`} label={LABEL[key](v)} onRemove={() => toggle(key, v)} />
            ))
          )}
        </div>
      )}
    </header>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex h-8 items-center gap-1 rounded-full bg-primary-tint pl-3 pr-1 text-sm font-medium text-text">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-surface"
      >
        <Icon name="close" size={16} />
      </button>
    </span>
  );
}

/* The bell and its panel. A popover rather than a menu: the rows are
   things to read, not actions to take, and a menu would promise each
   one does something. Escape and a click elsewhere close it, and focus
   returns to the bell. */
function Notifications() {
  const container = usePortalContainer();
  const items = [
    { band: "critical", title: "Brand A 500ml out of stock in 91 audited outlets", when: "2h ago" },
    { band: "attention", title: "Competitor X gained shelf share in Basra", when: "Yesterday" },
    { band: "average", title: "September audit is 74% complete", when: "Yesterday" },
    { band: "strong", title: "12 flagged outlets were revisited and verified", when: "3 days ago" },
  ] as const;
  return (
    <Popover.Root>
      <span className="relative">
        <Popover.Trigger
          render={
            <IconButton label="Notifications, 1 unread" className="!h-10 !w-10 bg-surface !text-text shadow-pill">
              <Icon name="bell" size={16} className="h-[18px] w-[18px]" />
            </IconButton>
          }
        />
        <span className="pointer-events-none absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" aria-hidden />
      </span>
      <Popover.Portal container={container}>
        <Popover.Positioner className="vm-positioner" side="bottom" align="end" sideOffset={8} collisionPadding={8}>
          <Popover.Popup className="vm-float w-[340px] max-w-[calc(100vw-16px)] rounded-2xl bg-surface p-2 shadow-[var(--vm-shadow-overlay)] outline-none">
            <Popover.Title className="px-2.5 py-2 text-sm font-semibold text-text">Notifications</Popover.Title>
            <ul>
              {items.map((n) => (
                <li key={n.title} className="flex gap-3 rounded-[12px] px-2.5 py-2.5">
                  <span
                    className="mt-[6px] h-2 w-2 shrink-0 rounded-full"
                    style={{ background: BAND_COLOR[n.band], boxShadow: `inset 0 0 0 1px ${BAND_EDGE[n.band]}` }}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="block text-sm text-text">{n.title}</span>
                    <span className="block text-xs text-text-muted">{n.when}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
