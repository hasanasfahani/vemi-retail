"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { retailAudit } from "@/lib/v2Content";
import Icon from "@/components/vemi/Icon";
import Sparkline from "@/components/ui/Sparkline";
import PlanogramScene, { type SlotState } from "@/components/v2/PlanogramScene";
import { BandChip } from "@/components/vemi/BandChip";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import { Gauge } from "@/components/vemi/Gauge";

/* The eight retail-audit capabilities, each with a representative live
   widget. One preview at a time — the list stays scannable, the panel
   carries the proof. */

const caps = retailAudit.capabilities;
/* Brand series order: your brand, the key competitor, everyone else. */
const comp = ["var(--vm-chart-2)", "var(--vm-chart-3)", "var(--vm-line-strong)"];

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-3">{children}</div>;
}

function AnimatedFill({
  width,
  tone,
  delay = 0,
  className = "",
}: {
  width: string;
  tone: string;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { width: 0 }}
      whileInView={{ width }}
      viewport={{ once: true, amount: 0.65 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ background: tone }}
    />
  );
}

function ChartReveal({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.7 }}
      transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* Counts up from zero.

   requestAnimationFrame is paused entirely while a tab is hidden, so a
   pure rAF counter can render 0 forever on a page that loads in a
   background tab. A safety timer therefore lands the final value even
   when no frames are ever delivered. Both setState calls happen in
   async callbacks, never synchronously in the effect body. */
function CountUp({ to, durationMs = 1100 }: { to: number; durationMs?: number }) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      const settle = setTimeout(() => setDisplay(to), 0);
      return () => clearTimeout(settle);
    }

    let raf = 0;
    const start = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setDisplay(Math.round(ease(t) * to));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    /* Frames may never arrive (hidden tab). Land on the real number. */
    const settle = setTimeout(() => setDisplay(to), durationMs + 400);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
    };
  }, [to, durationMs, reduceMotion]);

  return <>{display}</>;
}

/* Visibility score: the figure over a 0–100 gauge (the brand avoids
   donut forms). Counts up each time Visibility is picked. */
function ScoreRing({ value }: { value: number; size?: number }) {
  return (
    <div className="flex w-full max-w-[180px] flex-col">
      <span className="tnum text-[44px] leading-[48px]">
        <CountUp to={value} />
        <span className="ml-1 font-mono text-xs font-medium tracking-normal text-text-muted">/ 100</span>
      </span>
      <Gauge className="mt-3" value={value} label={`Visibility score ${value} of 100`} />
    </div>
  );
}

function Bar({
  label,
  value,
  scale,
  tone = "var(--vm-chart-1)",
  strong,
  suffix = "%",
  delay = 0,
}: {
  label: string;
  value: number;
  scale: number;
  tone?: string;
  strong?: boolean;
  suffix?: string;
  delay?: number;
}) {
  return (
    <Row>
      <span className={`w-28 shrink-0 truncate text-sm ${strong ? "font-semibold text-text" : "text-text-muted"}`}>
        {label}
      </span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-track">
        <AnimatedFill
          className="h-full rounded-full"
          width={`${(value / scale) * 100}%`}
          tone={tone}
          delay={delay}
        />
      </div>
      <span className="w-12 shrink-0 text-right font-mono text-sm font-medium text-text">
        {value}
        {suffix}
      </span>
    </Row>
  );
}

function StatusPill({ tone, children }: { tone: "good" | "warn" | "critical"; children: React.ReactNode }) {
  return (
    <BandChip band={tone === "good" ? "strong" : tone === "warn" ? "attention" : "critical"} label={String(children)} size="sm" />
  );
}

function Preview({ title }: { title: string }) {
  switch (title) {
    case "Availability & OOS":
      return (
        <div>
          <div className="flex items-end justify-between">
            <div>
              <span className="vm-label">On-shelf availability</span>
              <div className="tnum mt-1 text-[44px] leading-[48px]">73%</div>
            </div>
            <ChartReveal>
              <Sparkline data={[66, 68, 67, 70, 71, 70, 72, 73]} />
            </ChartReveal>
          </div>
          <div className="mt-5 flex h-4 gap-[3px] overflow-hidden rounded-full">
            <AnimatedFill className="h-full shrink-0 rounded-full" width="73%" tone="var(--vm-chart-1)" />
            <AnimatedFill className="h-full shrink-0 rounded-full" width="15%" tone="var(--vm-chart-2)" delay={0.16} />
            <AnimatedFill className="h-full shrink-0 rounded-full" width="12%" tone="var(--vm-chart-3)" delay={0.28} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-text">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--vm-chart-1)" }} />On shelf 73%</span>
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--vm-chart-2)" }} />Out of stock 15%</span>
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--vm-chart-3)" }} />Misplaced 12%</span>
          </div>
        </div>
      );

    case "Shelf share & facings":
      return (
        <div className="flex flex-col gap-2.5">
          {[
            { l: "Your brand", v: 28, s: true, t: "var(--vm-chart-1)" },
            { l: "Competitor A", v: 22, t: comp[0] },
            { l: "Competitor B", v: 18, t: comp[1] },
            { l: "Competitor C", v: 12, t: comp[2] },
          ].map((b, index) => (
            <Bar key={b.l} label={b.l} value={b.v} scale={34} tone={b.t} strong={b.s} delay={index * 0.08} />
          ))}
          <p className="mt-2 text-[13px] text-text-muted">Linear share of the category shelf · 46 facings counted</p>
        </div>
      );

    case "Pricing":
      return (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[13px] font-medium text-text-muted">
              <th className="pb-2 font-medium">SKU</th>
              <th className="pb-2 text-right font-medium">Shelf</th>
              <th className="pb-2 text-right font-medium">RRP</th>
              <th className="pb-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { s: "Cola 330ml", p: "750", r: "750", ok: true },
              { s: "Orange 330ml", p: "1,000", r: "900", ok: false },
              { s: "Water 500ml", p: "500", r: "500", ok: true },
            ].map((r) => (
              <tr key={r.s} className="border-b border-line last:border-0">
                <td className="py-2 font-medium text-text">{r.s}</td>
                <td className="mono py-2 text-right text-text">{r.p}</td>
                <td className="mono py-2 text-right text-text-muted">{r.r}</td>
                <td className="py-2 text-right">
                  {r.ok ? <StatusPill tone="good">At RRP</StatusPill> : <StatusPill tone="warn">+11%</StatusPill>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );

    case "Visibility":
      return (
        <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col">
            <ScoreRing value={68} />
            <div className="vm-label mt-2">Visibility score</div>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { p: "Eye-level", v: 42, prime: true },
              { p: "End-cap", v: 12, prime: true },
              { p: "Mid-shelf", v: 30, prime: false },
              { p: "Bottom", v: 16, prime: false },
            ].map((x, index) => (
              <Row key={x.p}>
                <span className={`w-20 shrink-0 text-sm ${x.prime ? "font-semibold text-text" : "text-text-muted"}`}>
                  {x.p}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-track">
                  <AnimatedFill
                    className="h-full rounded-full"
                    width={`${x.v}%`}
                    tone={x.prime ? "var(--vm-chart-1)" : "var(--vm-chart-3)"}
                    delay={index * 0.08}
                  />
                </div>
                <span className="w-10 shrink-0 text-right font-mono text-sm text-text">{x.v}%</span>
              </Row>
            ))}
            <p className="mt-2 text-sm text-text-muted">
              <span className="font-semibold text-text">54%</span> of your facings sit in prime
              positions · 46 facings counted
            </p>
          </div>
        </div>
      );

    case "Planogram compliance": {
      /* Before / after the same bay, the way the portal shows a
         follow-up audit: the agreed layout, the deviations found, and
         the corrected shelf on the next visit. */
      const before: SlotState[][] = [
        ["planned", "planned", "planned", "wrong", "planned", "planned"],
        ["planned", "empty", "planned", "planned", "wrong", "planned"],
        ["planned", "planned", "planned", "planned", "planned", "empty"],
      ];
      const after: SlotState[][] = [
        ["planned", "planned", "planned", "planned", "planned", "planned"],
        ["planned", "planned", "planned", "planned", "planned", "planned"],
        ["planned", "planned", "planned", "planned", "planned", "planned"],
      ];

      return (
        <div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="vm-label">Compliance</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="tnum !text-lg !text-text-muted line-through">83%</span>
                <span aria-hidden className="text-text-muted">&rarr;</span>
                <span className="tnum text-[44px] leading-[48px]">
                  <CountUp to={100} />%
                </span>
              </div>
            </div>
            <ConfidenceBadge level="measured" size="sm">Verified on re-audit</ConfidenceBadge>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <figure className="min-w-0">
              <figcaption className="vm-label mb-2">
                Before &middot; audit
              </figcaption>
              <PlanogramScene rows={before} />
            </figure>
            <figure className="min-w-0">
              <figcaption className="vm-label mb-2">
                After &middot; re-audit
              </figcaption>
              <PlanogramScene rows={after} />
            </figure>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-text">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--vm-chart-1)" }} />As planned</span>
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--vm-chart-3)" }} />Wrong SKU</span>
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border border-dashed border-text" />Empty slot</span>
          </div>
        </div>
      );
    }

    case "Promotions & POSM":
      return (
        <div className="flex flex-col divide-y divide-line">
          {[
            { w: "20% multi-buy bundle", who: "Competitor A · Baghdad", t: "2d ago" },
            { w: "Gondola end-cap display", who: "Competitor B · Basra", t: "4d ago" },
            { w: "Shelf wobbler + price card", who: "Your brand · Erbil", t: "6d ago" },
          ].map((p) => (
            <div key={p.w} className="flex items-center gap-3 py-2.5 first:pt-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-tint">
                <Icon name="photo" className="h-4 w-4 text-text" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">{p.w}</p>
                <p className="truncate text-xs text-text-muted">{p.who}</p>
              </div>
              <span className="shrink-0 text-xs text-text-muted">{p.t}</span>
            </div>
          ))}
        </div>
      );

    case "Assortment":
      return (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[13px] font-medium text-text-muted">
              <th className="pb-2 font-medium">SKU</th>
              <th className="pb-2 text-center font-medium">Listed</th>
              <th className="pb-2 text-center font-medium">In store</th>
              <th className="pb-2 text-center font-medium">On shelf</th>
            </tr>
          </thead>
          <tbody>
            {[
              { s: "Cola 330ml", a: true, b: true, c: true },
              { s: "Cola 1L PET", a: true, b: true, c: false },
              { s: "Orange 330ml", a: true, b: false, c: false },
              { s: "Energy 250ml", a: false, b: false, c: false },
            ].map((r) => (
              <tr key={r.s} className="border-b border-line last:border-0">
                <td className="py-2 font-medium text-text">{r.s}</td>
                {[r.a, r.b, r.c].map((v, i) => (
                  <td key={i} className="py-2 text-center">
                    {/* filled = yes, hollow ring = no: shape, not green/grey */}
                    <span
                      className={`inline-block h-3 w-3 rounded-full ${v ? "bg-chart-1" : "border-2 border-line-strong"}`}
                      aria-label={v ? "yes" : "no"}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );

    case "Competitor tracking":
      /* A dot plot rather than a third table (owner, 3 Dec 2026:
         "diversify the charts"): each brand placed by shelf share and
         availability, so who leads on both reads at a glance. */
      return <CompetitorDots />;

    default:
      return null;
  }
}

const RIVALS: { b: string; a: number; s: number; me?: boolean; tone: string }[] = [
  { b: "Your brand", a: 73, s: 28, me: true, tone: "var(--vm-chart-1)" },
  { b: "Competitor A", a: 68, s: 22, tone: comp[0] },
  { b: "Competitor B", a: 64, s: 18, tone: comp[1] },
  { b: "Competitor C", a: 59, s: 12, tone: comp[2] },
];

function CompetitorDots() {
  const reduceMotion = useReducedMotion();
  /* Plot box in viewBox units; labels sit beside each dot. */
  const W = 420, H = 224, L = 40, R = 16, T = 14, B = 50;
  const x = (v: number) => L + ((v - 8) / (32 - 8)) * (W - L - R);
  const y = (v: number) => T + ((78 - v) / (78 - 54)) * (H - T - B);
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label="Brands by shelf share and availability: your brand 28% share and 73% availability, Competitor A 22% and 68%, Competitor B 18% and 64%, Competitor C 12% and 59%.">
        {[58, 66, 74].map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--vm-chart-grid)" />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="var(--vm-text-muted)">{t}%</text>
          </g>
        ))}
        {[10, 20, 30].map((t) => (
          <text key={t} x={x(t)} y={H - B + 20} textAnchor="middle" fontSize="11.5" fill="var(--vm-text-muted)">{t}%</text>
        ))}
        <text x={W - R} y={H - 4} textAnchor="end" fontSize="11.5" fontWeight="600" fill="var(--vm-text-muted)">Shelf share →</text>
        <text x={L} y={T - 2} fontSize="11.5" fontWeight="600" fill="var(--vm-text-muted)">Availability</text>
        {RIVALS.map((r, i) => (
          <motion.g
            key={r.b}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {r.me && <circle cx={x(r.s)} cy={y(r.a)} r={16} fill="var(--vm-chart-1)" fillOpacity={0.16} />}
            <circle cx={x(r.s)} cy={y(r.a)} r={r.me ? 8 : 6.5} fill={r.tone} stroke="var(--vm-surface)" strokeWidth={2} />
            <text
              x={x(r.s) + (r.me ? -14 : 12)}
              y={y(r.a) + 4}
              textAnchor={r.me ? "end" : "start"}
              fontSize="12.5"
              fontWeight={r.me ? 700 : 500}
              fill="var(--vm-text)"
            >
              {r.b}
            </text>
          </motion.g>
        ))}
      </svg>
      <figcaption className="mt-1 text-[13px] text-text-muted">Up and right is better · 4 brands, 46 outlets audited</figcaption>
    </figure>
  );
}

export default function CapabilityExplorer({ lead }: { lead: string }) {
  const [active, setActive] = useState(0);
  const current = caps[active];
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  /* Hover selects only when the mouse really moves (owner, 3 Dec 2026:
     "ensure the hover is correct"). Scrolling the page under a resting
     pointer makes the browser report a pointer over a new item at the
     same screen position; those reports are ignored, so the selection
     never jumps while someone scrolls past the list. */
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const hoverSelect = (e: React.PointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    const last = lastPointer.current;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    if (last && last.x === e.clientX && last.y === e.clientY) return;
    if (i !== active) setActive(i);
  };

  /* Arrow keys, Home and End move between capabilities (two columns,
     so left/right step by one as up/down do). */
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = caps.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };

  /* v2.0 (approved 2 Dec 2026): the preview floats on the left, the lead
     and the eight measures as check-circle bullets on the right. Each
     measure is a tab: hover, click or the arrow keys pick one and the card
     shows it, replaying its chart. */
  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-[60px]">
      <div
        id="cap-panel"
        role="tabpanel"
        aria-labelledby={`cap-tab-${active}`}
        className="vm-floatcard order-2 flex min-h-[340px] flex-col lg:order-1"
      >
        <div className="flex items-center justify-between gap-3 px-6 pt-6 sm:px-8 sm:pt-8">
          <span className="text-xl font-bold tracking-[-0.01em] text-text">{current.title}</span>
          <ConfidenceBadge level="estimated" size="sm">Sample figure</ConfidenceBadge>
        </div>
        <div key={active} className="panel-in flex flex-1 flex-col justify-center px-6 pb-6 pt-5 sm:px-8 sm:pb-8">
          <Preview title={current.title} />
        </div>
      </div>

      <div className="order-1 lg:order-2">
        <p className="vm-body-lg max-w-[520px]">{lead}</p>
        <div className="mt-7 grid gap-x-4 gap-y-1 sm:grid-cols-2" role="tablist" aria-label="Retail intelligence capabilities">
          {caps.map((c, i) => {
            const on = i === active;
            return (
              <button
                key={c.title}
                ref={(el) => { refs.current[i] = el; }}
                type="button"
                role="tab"
                id={`cap-tab-${i}`}
                aria-selected={on}
                aria-controls="cap-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                /* Hover switches the measure as on the live site (owner,
                   3 Dec 2026), so moving down the list plays each chart;
                   touch keeps tap-to-select. */
                onPointerMove={(e) => hoverSelect(e, i)}
                onKeyDown={(e) => onKey(e, i)}
                /* No separate hover tint: hovering selects, so only the
                   selected item is ever highlighted, and the highlight
                   moves quickly enough that two never look selected. */
                className={`flex items-start gap-3.5 rounded-[18px] p-3 text-left transition-[background-color,box-shadow] duration-100 ${
                  on ? "bg-surface shadow-pill" : ""
                }`}
              >
                <span className={`vm-check ${on ? "!bg-primary !text-primary-fg" : ""}`}>
                  <Icon name="tick" size={16} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15.5px] font-semibold text-text">{c.title}</span>
                  <span className="mt-0.5 block text-sm leading-[1.45] text-text-body">{c.short}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
