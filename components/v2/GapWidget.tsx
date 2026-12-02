"use client";

import { motion, useReducedMotion } from "framer-motion";
import { gap } from "@/lib/v2Content";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";

/* The section's argument in one floating card (brand v2.0): what the
   paperwork claims (Slate 300), what the shelf shows (data blue), and
   the distance between them as the big figure. Illustrative, and it
   says so. */

const w = gap.widget;
const delta = w.reportedValue - w.actualValue;

function Row({ label, value, color, delay }: { label: string; value: number; color: string; delay: number }) {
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
          initial={reduceMotion ? false : { width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true, amount: 0.7 }}
          transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

export default function GapWidget() {
  return (
    <section className="vm-floatcard p-6 sm:p-8" aria-label={w.eyebrow}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold tracking-[-0.01em] text-text">Reported vs actual</h3>
        <ConfidenceBadge level="estimated" size="sm">Sample figure</ConfidenceBadge>
      </header>

      <p className="mt-3.5 text-[15.5px] leading-[1.5] text-text-body">
        Of {w.reportedValue}% reported distribution, Vemi could verify {w.actualValue}% on the shelf.
      </p>

      <Row label={w.reportedLabel} value={w.reportedValue} color="var(--vm-chart-3)" delay={0} />
      <Row label={w.actualLabel} value={w.actualValue} color="var(--vm-chart-1)" delay={0.12} />

      <footer className="mt-[26px] flex items-center gap-[18px] border-t border-line pt-[22px]">
        <b className="whitespace-nowrap text-[40px] font-extrabold leading-none tracking-[-0.03em] text-text tabular-nums sm:text-[46px]">
          {delta} pts
        </b>
        <span className="text-sm leading-[1.45] text-text-body">{w.gapBody}</span>
      </footer>
    </section>
  );
}
