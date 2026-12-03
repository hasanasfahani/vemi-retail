"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { gap } from "@/lib/v2Content";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";

/* The section's argument in one floating card (brand v2.0): what the
   paperwork claims (Slate 300), what the shelf shows (data blue), and
   the distance between them as the big figure. Illustrative, and it
   says so.

   The gap moves (owner, 3 Dec 2026, D16 in docs/BRAND-V2-REVIEW-PLAN.md):
   when the card comes into view the verified bar fills to 73%, then a
   striped red segment fills the rest of the way to the reported 96%
   while "23 pts" counts up, and its stripes keep drifting so the eye
   keeps finding it. For visitors who turn motion off, everything is
   drawn in place and still. */

const w = gap.widget;
const delta = w.reportedValue - w.actualValue;
const EASE = [0.22, 1, 0.36, 1] as const;
const RED_DELAY = 1.0;
const RED_TIME = 0.9;

function Row({
  label,
  value,
  color,
  delay,
  play,
  children,
}: {
  label: string;
  value: number;
  color: string;
  delay: number;
  play: boolean;
  children?: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="mt-[22px]">
      <div className="mb-2.5 flex items-baseline justify-between gap-3 text-sm font-medium text-text-body">
        <span>{label}</span>
        <b className="font-bold tabular-nums text-text">{value}%</b>
      </div>
      <div className="relative h-3.5 overflow-hidden rounded-full bg-track">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          initial={reduceMotion ? false : { width: "0%" }}
          animate={reduceMotion || play ? { width: `${value}%` } : { width: "0%" }}
          transition={{ duration: 0.8, delay, ease: EASE }}
          style={reduceMotion ? { background: color, width: `${value}%` } : { background: color }}
        />
        {children}
      </div>
    </div>
  );
}

/* Counts from 0 to `to` over the red segment's fill. Its own component,
   so the count's re-renders never touch the animated bars. */
function GapCount({ to, play }: { to: number; play: boolean }) {
  const reduce = useReducedMotion();
  const n = useCount(to, play, reduce);
  return <span className="text-status-critical-text">{n}</span>;
}

function useCount(to: number, play: boolean, reduce: boolean | null) {
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) return;
    if (!play) return;
    let raf = 0;
    const start = performance.now() + RED_DELAY * 1000;
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - start) / (RED_TIME * 1000)));
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, play, reduce]);
  return reduce ? to : n;
}

export default function GapWidget() {
  const ref = useRef<HTMLElement>(null);
  const play = useInView(ref, { once: true, amount: 0.35 });
  const reduceMotion = useReducedMotion();

  return (
    <section ref={ref} className="vm-floatcard p-6 sm:p-8" aria-label={w.eyebrow}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold tracking-[-0.01em] text-text">Reported vs actual</h3>
        <ConfidenceBadge level="estimated" size="sm">Sample figure</ConfidenceBadge>
      </header>

      <p className="mt-3.5 text-[15.5px] leading-[1.5] text-text-body">
        Of {w.reportedValue}% reported distribution, Vemi could verify {w.actualValue}% on the shelf.
      </p>

      <Row label={w.reportedLabel} value={w.reportedValue} color="var(--vm-chart-3)" delay={0} play={play} />
      <Row label={w.actualLabel} value={w.actualValue} color="var(--vm-chart-1)" delay={0.12} play={play}>
        {/* The gap itself: red, striped, drifting. */}
        <motion.span
          aria-hidden
          className="vm-gapstripe absolute inset-y-0 rounded-r-full"
          style={reduceMotion ? { left: `${w.actualValue}%`, width: `${delta}%` } : { left: `${w.actualValue}%` }}
          initial={reduceMotion ? false : { width: "0%" }}
          animate={reduceMotion || play ? { width: `${delta}%` } : { width: "0%" }}
          transition={{ duration: RED_TIME, delay: RED_DELAY, ease: EASE }}
        />
      </Row>

      <footer className="mt-[26px] flex items-center gap-[18px] border-t border-line pt-[22px]">
        <b className="whitespace-nowrap text-[40px] font-extrabold leading-none tracking-[-0.03em] text-text tabular-nums sm:text-[46px]">
          <GapCount to={delta} play={play} /> pts
        </b>
        <span className="text-sm leading-[1.45] text-text-body">{w.gapBody}</span>
      </footer>
    </section>
  );
}
