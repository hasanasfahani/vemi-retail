"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/vemi/Logo";
import Icon, { type IconName } from "@/components/vemi/Icon";
import { Ring } from "@/components/vemi/Ring";
import { AreaTrend, Spark } from "@/components/v2/SmoothCharts";

/* The product under the hero (brand v2.0). It replaces the portal
   screenshot: the same dashboard, drawn from markup with the sample
   names (plan D5, owner 2 Dec 2026: no real brands), so it never goes
   stale and stays sharp. It is laid out once at a fixed size and scaled
   as a whole to the width it is given, like a picture of the product,
   so the composition is the same on a phone and on a desktop.

   The figures are the public demo portal's own (September 2026). The
   visual is hidden from assistive tech; the caption says what it shows. */

const STAGE = { w: 1092, h: 600 };

const RAIL: IconName[] = ["dashboard", "performance", "competition", "insights", "actions", "pos", "watchlist", "report", "trends"];

const KPIS = [
  { label: "Listings checked", value: "2,805", note: "client SKU × outlet pairs", tone: "muted" },
  { label: "Gaps found", value: "347", note: "Needs attention", tone: "attention" },
  { label: "Outlets audited", value: "742", note: "74.2% of outlets in scope", tone: "muted" },
  { label: "Execution score", value: "82", note: "Average · target 85", tone: "average" },
] as const;

const FINDINGS = [
  { title: "Competitor X holds 59.4% of the shelf where Brand A is out", note: "292 outlets", spark: [57, 58, 58.4, 59, 59.2, 59.4] },
  { title: "Brand A 500ml is out of stock in 91 outlets", note: "Up from 40 in April", spark: [40, 52, 61, 70, 84, 91] },
  { title: "123 outlets carry a thinner Brand A range", note: "281 SKU listings of headroom", spark: [140, 132, 128, 126, 124, 123] },
] as const;

const TONE = {
  muted: "text-text-muted",
  attention: "text-status-attention-text",
  average: "text-status-average-text",
} as const;

function useFitScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / STAGE.w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, scale };
}

function Stage() {
  return (
    <div className="relative" style={{ width: STAGE.w, height: STAGE.h }}>
      {/* the app frame, cut by the panel's bottom edge */}
      <div className="grid h-full grid-cols-[72px_1fr] overflow-hidden rounded-t-[28px] bg-bg shadow-float">
        <div className="flex flex-col items-center gap-[22px] bg-panel py-[22px]">
          <Mark size={26} title="" />
          {RAIL.map((name, i) => (
            <span key={name} className={i === 0 ? "text-primary" : "text-text"}>
              <Icon name={name} size={20} />
            </span>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_320px] content-start gap-[18px] px-[26px] py-[22px]">
          <div className="col-span-2 flex items-center gap-3">
            <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-text text-[11px] font-bold text-surface">SB</span>
            <span className="text-[15px] font-semibold text-text">Sample Beverages</span>
            <span className="text-sm font-medium text-text-muted">Brand A · Iraq</span>
            <span className="flex-1" />
            <span className="vm-badge vm-badge--measured">
              <span className="vm-badge__dot" />
              Measured · Data through 20 Sep 2026
            </span>
            <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-surface text-text shadow-pill">
              <Icon name="bell" size={16} />
            </span>
            <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-primary-tint text-[12px] font-semibold text-text">SU</span>
          </div>

          <div className="grid min-w-0 content-start gap-[18px]">
            <div className="rounded-[24px] bg-surface p-6">
              <div className="mb-3.5 flex items-center justify-between">
                <h4 className="flex items-center gap-2 text-base font-bold text-text">
                  <Icon name="performance" size={16} className="text-primary" />
                  Summary · September 2026
                </h4>
                <span className="vm-caps">742 outlets</span>
              </div>
              <div className="grid grid-cols-4">
                {KPIS.map((k, i) => (
                  <div key={k.label} className={i === 0 ? "pr-4" : "border-l border-line px-4"}>
                    <div className="vm-caps !text-[10.5px]">{k.label}</div>
                    <div className="mt-2 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-text tabular-nums">{k.value}</div>
                    <div className={`mt-1.5 text-xs font-medium ${TONE[k.tone]}`}>{k.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] bg-surface p-6">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="flex items-center gap-2 text-base font-bold text-text">
                  <Icon name="trend" size={16} className="text-primary" />
                  Availability, last six audits
                </h4>
                <span className="flex items-center gap-4 text-[13px] font-semibold text-text-body">
                  <span className="inline-flex items-center gap-2">
                    <i className="inline-block h-[3px] w-4 rounded-full bg-chart-1" />
                    Brand A
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <i className="inline-block h-[3px] w-4 rounded-full bg-chart-3" />
                    Rest of category
                  </span>
                </span>
              </div>
              <AreaTrend
                width={582}
                height={190}
                min={84}
                max={92}
                ticks={[84, 86, 88, 90, 92]}
                format={(v) => `${v}%`}
                labels={["Apr", "May", "Jun", "Jul", "Aug", "Sep"]}
                series={[
                  { values: [90.2, 90.6, 90.1, 89.9, 89.8, 89.7], color: "var(--vm-chart-3)" },
                  { values: [89.6, 89.9, 89.0, 88.4, 87.9, 87.6], color: "var(--vm-chart-1)", main: true },
                ]}
              />
            </div>
          </div>

          <div className="self-start rounded-[24px] bg-surface p-6">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-base font-bold text-text">
                <Icon name="alert-triangle" size={16} className="text-status-attention-text" />
                Needs attention
              </h4>
              <span className="vm-caps">28 findings</span>
            </div>
            <div>
              {FINDINGS.map((f, i) => (
                <div key={f.title} className={`grid grid-cols-[1fr_70px] items-center gap-2.5 py-3 ${i ? "border-t border-line" : ""}`}>
                  <div>
                    <b className="block text-[13.5px] font-semibold leading-[1.3] text-text">{f.title}</b>
                    <small className="text-xs font-medium text-text-muted">{f.note}</small>
                  </div>
                  <Spark values={f.spark} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* floating over the frame */}
      <span className="vm-chipfloat absolute -right-6 -top-7">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-status-critical-tint text-status-critical-text">
          <Icon name="alert-triangle" size={16} className="h-3.5 w-3.5" />
        </span>
        Sample Beverages
        <span className="font-medium text-text-muted">Alert:</span>
        29 outlets critical
      </span>
      <div className="vm-floatcard absolute -right-8 bottom-12 flex items-center gap-4 !rounded-[22px] px-[22px] py-[18px]">
        <Ring value={82} label="Execution score 82 of 100">
          <b className="text-[22px] font-bold text-text">82</b>
        </Ring>
        <div>
          <div className="vm-caps">Execution score</div>
          <div className="mt-1.5 text-[15px] font-semibold leading-[1.3] text-text">3 pts under the 85 target</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductShowcase() {
  const { ref, scale } = useFitScale();
  return (
    <section aria-labelledby="showcase-caption" className="container-vemi mt-4 sm:mt-8">
      <figure className="vm-panel relative m-0 overflow-hidden px-[clamp(14px,6.2vw,80px)] pt-[clamp(28px,5.4vw,70px)]">
        <figcaption id="showcase-caption" className="sr-only">
          The Vemi dashboard with sample data for Sample Beverages: 2,805 listings checked, 347 gaps found, 742 outlets
          audited, an execution score of 82 against a target of 85, availability falling from 89.6% to 87.6% over six
          audits, and four findings that need attention.
        </figcaption>
        <div ref={ref} aria-hidden style={{ height: STAGE.h * scale }}>
          <div style={{ width: STAGE.w, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <Stage />
          </div>
        </div>
      </figure>
    </section>
  );
}
