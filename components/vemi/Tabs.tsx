"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "./cx";
import Icon from "./Icon";

export interface TabItem<T extends string> { id: T; label: string; count?: number; panelId?: string }

/** Sections within a page. Arrow keys, Home and End move between tabs.

    A strip wider than its column scrolls sideways, and says so: the
    edge that hides tabs fades out and carries a chevron that pages the
    strip along. Without them the last tab was cut mid-word ("Respond
    t…") with nothing to say more were there, and a mouse with no
    sideways wheel had no way to reach them (docs/PORTAL-UX-PLAN.md K4).
    The chevrons are for the pointer only; keyboard and screen-reader
    users already reach every tab through the tablist. */
export function Tabs<T extends string>({
  items, value, onChange, ariaLabel, className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ start: false, end: false });

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft < max - 1;
      setMore((m) => (m.start === start && m.end === end ? m : { start, end }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [items.length]);

  /* The selected tab is never left behind the fade. */
  useEffect(() => {
    const el = listRef.current;
    const tab = refs.current[items.findIndex((t) => t.id === value)];
    if (!el || !tab) return;
    const c = el.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const room = 48;
    if (t.left < c.left + room) el.scrollLeft -= c.left + room - t.left;
    else if (t.right > c.right - room) el.scrollLeft += t.right - (c.right - room);
  }, [value, items]);

  const page = (dir: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: reduce ? "auto" : "smooth" });
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = items.length;
    const next =
      e.key === "ArrowRight" ? (i + 1) % n
      : e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(items[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="vm-tabs-wrap" data-more-start={more.start || undefined} data-more-end={more.end || undefined}>
    <div ref={listRef} className={cx("vm-tabs", className)} role="tablist" aria-label={ariaLabel}>
      {items.map((t, i) => {
        const selected = value === t.id;
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={selected}
            aria-controls={t.panelId}
            tabIndex={selected ? 0 : -1}
            className="vm-tab"
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {t.count !== undefined && <span className="vm-tab__count">{t.count}</span>}
          </button>
        );
      })}
    </div>
      {more.start && (
        <button type="button" tabIndex={-1} aria-hidden className="vm-tabs__more vm-tabs__more--start" onClick={() => page(-1)}>
          <Icon name="chevron-left" className="h-4 w-4" />
        </button>
      )}
      {more.end && (
        <button type="button" tabIndex={-1} aria-hidden className="vm-tabs__more vm-tabs__more--end" onClick={() => page(1)}>
          <Icon name="chevron-right" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
