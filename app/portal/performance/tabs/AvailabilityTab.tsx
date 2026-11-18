"use client";

import { LOCALE } from "@/lib/format";
import { useMemo } from "react";

/* AVAILABILITY — is the product on the shelf where it is listed.

   Listings are the denominator throughout, never outlets: an outlet
   that never carried Pepsi 2.25L has not "run out" of it, and counting
   it as a failure would make the range look like a supply problem. */

import { countDetail, scoreBandDetail } from "@/lib/market/bandDetail";
import WatchEye from "@/components/market/WatchEye";
import { KPI_NAME } from "@/lib/market/kpiLabels";
import { Card, StatCard } from "@/components/market/ui";
import KpiGapBar from "@/components/market/KpiGapBar";
import DownloadGaps from "@/components/market/DownloadGaps";
import RequestFollowUp from "@/components/market/RequestFollowUp";
import { ChartLegend, DotPlot, Heatmap, RankedBars, ShareDonut, StackedBars, brandColor, MEASURE } from "@/components/market/charts";
import { scoreBand } from "@/components/market/ui/health";
import { availability } from "@/lib/market/performance";
import { clientBrand, governorates, governorateName } from "@/lib/market";
import { asOf } from "@/lib/market/asOf";
import { useTargets } from "@/components/market/useTargets";
import { issuesFor, scopeOf } from "@/lib/market/issues";
import type { MarketView } from "@/lib/market/filters";

export default function AvailabilityTab({ view }: { view: MarketView }) {
  const targets = useTargets();
  const a = availability(view);

  /* The gaps this tab is about, under whatever filter is active —
     the same records the export writes and a follow-up request will
     carry, so the header, the file and the request cannot disagree. */
  const issues = useMemo(() => issuesFor(view, "availability"), [view]);
  const scope = useMemo(() => scopeOf(issues), [issues]);
  /* How the market is actually spread on this measure — the thing
     the headline average is worst at telling you. */
  const spread = useMemo(
    () => view.scores.map((s) => s.availability).filter((v): v is number => v !== null),
    [view]
  );


  /* ---------- what each chart found (brand: every chart says it) ---------- */
  const basis = { asOf: asOf(view.month), base: `${a.listings.toLocaleString(LOCALE)} listings` };
  const govSorted = [...a.byGovernorate].sort((x, y) => x.value - y.value);
  const govLow = govSorted[0];
  const govHigh = govSorted[govSorted.length - 1];
  const govSoWhat = govLow
    ? `${govLow.label} is lowest at ${govLow.value}%, ${Math.round((targets.availability - govLow.value) * 10) / 10} pts under the ${targets.availability}% target; ${govHigh.label} is highest at ${govHigh.value}%.`
    : "No governorate has listings in this view.";
  const channelGaps = a.byChannel.map((r) => ({ ...r, gap: Math.round((r.client - r.category) * 10) / 10 }));
  const channelWorst = [...channelGaps].sort((x, y) => x.gap - y.gap)[0];
  const channelSoWhat = !channelWorst
    ? "No channel has listings in this view."
    : channelWorst.gap < 0
      ? `${clientBrand.name} trails the rest of the category most in ${channelWorst.label}: ${channelWorst.client}% against ${channelWorst.category}%.`
      : `${clientBrand.name} is at or ahead of the rest of the category in every format; the narrowest lead is ${channelWorst.label} at ${channelWorst.gap} pts.`;
  const skuWorst = [...a.bySku].sort((x, y) => x.value - y.value)[0];
  const skuSoWhat = skuWorst
    ? `${skuWorst.label} is the line to fix: ${skuWorst.value}% available where listed, ${Math.round((targets.availability - skuWorst.value) * 10) / 10} pts under target.`
    : "No client line is listed in this view.";
  const reasonTotal = a.byReason.reduce((t, r) => t + r.value, 0) || 1;
  const reasonTop = [...a.byReason].sort((x, y) => y.value - x.value)[0];
  const reasonSoWhat = reasonTop
    ? `${reasonTop.name} explains ${Math.round((reasonTop.value / reasonTotal) * 1000) / 10}% of the ${a.gaps.toLocaleString(LOCALE)} gaps, the first conversation to have.`
    : "No gaps were found in this view.";
  let hot = { sku: "", gov: "", n: 0 };
  for (const sku of a.bySku)
    for (const g of governorates) {
      const n = a.gapAt(sku.id, g.id) ?? 0;
      if (n > hot.n) hot = { sku: sku.label, gov: g.name, n };
    }
  const heatSoWhat = hot.n
    ? `${hot.sku} in ${hot.gov} has the most empty listings (${hot.n}); start the route there.`
    : "No listed line was found empty in this view.";

  return (
    <div className="flex flex-col gap-6">
      <KpiGapBar
        label={KPI_NAME.availability}
        value={a.rate}
        target={targets.availability}
        spread={spread}
        affectedPos={scope.affectedPos}
        issues={scope.issues}
        issueNoun="SKU availability gaps"
        actions={
          <>
            <DownloadGaps kpi="availability" issues={issues} view={view} full={view} />
            <RequestFollowUp kpi="availability" issues={issues} view={view} />
          </>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Listings checked"
          value={a.listings}
          explain="One listing is one client SKU at one outlet. An outlet that carries four client lines contributes four listings, so a wide-range outlet weighs more than a narrow one — which is the point: availability is measured over shelf positions, not over addresses."
          watch={
            <WatchEye
              kpi="availability"
              scope={{}}
              value={a.rate}
              target={targets.availability}
              month={view.month}
              size="sm"
            />
          }
          footnote="Client SKU × outlet pairs audited this month"
        />
        <StatCard
          label="Gaps found"
          value={a.gaps}
          band={a.gaps > 0 ? "attention" : "strong"}
          detail={countDetail({
            count: a.gaps,
            total: a.listings,
            of: "listings checked",
            against: { label: "Found in stock", count: a.listings - a.gaps },
            footnote:
              "A gap is a line the outlet LISTS and did not have. Space that is already agreed, already priced, and earning nothing.",
          })}
          explain="Listed client lines found out of stock on the visit. It excludes lines the outlet never carried — that is the Assortment tab's question, not this one."
          watch={
            <WatchEye
              kpi="gapsFound"
              scope={{}}
              value={a.gaps}
              /* Zero is the only defensible goal for a line the outlet
                 has already agreed to stock. */
              target={0}
              month={view.month}
              size="sm"
            />
          }
          footnote="Listed lines standing empty on the visit"
        />
        <StatCard
          label="Outlets audited"
          value={view.posCount}
          explain="Outlets the field team actually reached this cycle. Every rate on this page divides by this, never by the outlets in scope — an outlet nobody visited must not be counted as one with an empty shelf."
          watch={
            <WatchEye
              kpi="coverage"
              scope={{}}
              value={view.coveragePct}
              target={100}
              month={view.month}
              size="sm"
            />
          }
          footnote={`${view.coveragePct}% of the outlets in scope`}
        />
        <StatCard
          label={KPI_NAME.score}
          value={view.kpi.score}
          target={targets.score}
          band={scoreBand(view.kpi.score)}
          detail={scoreBandDetail(view.kpi.score)}
          explain="The weighted composite of all five measures — availability 30, shelf share 25, assortment 20, price 15, POSM 10 — each measure taken across every reading in view, the same calculation the dashboard and the governorate cards use."
          watch={
            <WatchEye
              kpi="score"
              scope={{}}
              value={view.kpi.score}
              target={targets.score}
              month={view.month}
              size="sm"
            />
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Availability by governorate" lead="Client listings on shelf, per governorate." soWhat={govSoWhat} {...basis} confidence="measured" footnote={`Each bar is the share of client listings found in stock; the dark tick marks the ${targets.availability}% target.`}>
          <RankedBars
            rows={a.byGovernorate.map((row) => ({
              id: row.id,
              label: row.label,
              watch: (
                <WatchEye
                  kpi="availability"
                  scope={{ governorateId: row.id }}
                  value={row.value}
                  target={targets.availability}
                  month={view.month}
                  size="sm"
                />
              ),
              value: row.value,
              meta: `${row.listings.toLocaleString(LOCALE)} listings across ${row.outlets.toLocaleString(LOCALE)} outlets`,
            }))}
            max={100}
            par={targets.availability}
            unit="%"
          />
        </Card>

        <Card
          title="Availability by channel"
          lead="The client against every other brand in the same format."
          soWhat={channelSoWhat}
          {...basis}
          confidence="measured"
          table={{ columns: ["Channel", clientBrand.name, "Rest of category"], numeric: [false, true, true], rows: a.byChannel.map((r) => [r.label, `${r.client}%`, `${r.category}%`]) }}
          action={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <ChartLegend
                items={[
                  { id: "client", name: "Pepsi", color: MEASURE },
                  { id: "category", name: "Rest of category", color: "var(--vm-chart-3)" },
                ]}
              />
              {/* Grouped bars have no row to hang a control on, so the
                  eyes sit beside the legend that names the formats. */}
              <span className="flex items-center gap-0.5">
                {a.byChannel.map((row) => (
                  <span key={row.id} className="inline-flex items-center gap-0.5 text-xs text-text-muted">
                    {row.label}
                    <WatchEye
                      kpi="availability"
                      scope={{ channel: row.id }}
                      value={row.client}
                      target={targets.availability}
                      month={view.month}
                      size="sm"
                    />
                  </span>
                ))}
              </span>
            </span>
          }
          footnote="A rate is only good or bad relative to what everyone else in that format achieves."
        >
          <StackedBars
            data={a.byChannel.map((row) => ({
              label: row.label,
              client: row.client,
              category: row.category,
            }))}
            series={[
              { key: "client", name: "Pepsi", color: MEASURE },
              { key: "category", name: "Rest of category", color: "var(--vm-chart-3)" },
            ]}
            mode="grouped"
            max={100}
            height={230}
          />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card
          title="Availability by SKU"
          lead="Worst first — the line to fix, not the range to admire."
          soWhat={skuSoWhat}
          {...basis}
          confidence="measured"
          footnote="Measured only where the SKU is listed, so a SKU nobody stocks cannot look like one everybody has run out of. One dot per line on a shared scale, which stays readable as the range grows."
        >
          <DotPlot
            rows={a.bySku.map((row) => ({
              id: row.id,
              label: row.label,
              value: row.value,
              color: brandColor("pepsi"),
              watch: (
                <WatchEye
                  kpi="availability"
                  scope={{ skuId: row.id }}
                  value={row.value}
                  target={targets.availability}
                  month={view.month}
                  size="sm"
                />
              ),
            }))}
            min={0}
            max={100}
            par={targets.availability}
            unit="%"
          />
        </Card>

        <Card
          title="Why the shelf was empty"
          lead="Reason recorded by the auditor who found the gap."
          soWhat={reasonSoWhat}
          asOf={basis.asOf}
          base={`${a.gaps.toLocaleString(LOCALE)} gaps`}
          confidence="measured"
          footnote="Each segment is the share of gaps the auditor attributed to that reason; the list carries every value."
          action={
            /* A reason is not a slice the audit can be re-run against,
               so the eye pins the gap count the ring totals rather than
               a wedge of it. */
            <WatchEye
              kpi="gapsFound"
              scope={{}}
              value={a.gaps}
              target={0}
              month={view.month}
              size="sm"
            />
          }
        >
          <ShareDonut
            palette="category"
            slices={a.byReason.map((row) => ({ id: row.id, name: row.name, value: row.value }))}
            centerValue={a.gaps.toLocaleString(LOCALE)}
            centerLabel="gaps"
          />
        </Card>
      </div>

      <Card
        title="Where each SKU is failing"
        lead="Out-of-stock counts by SKU and governorate."
        soWhat={heatSoWhat}
        {...basis}
        confidence="measured"
        footnote="Cells count listed lines found empty. A dash means no audited outlet in that governorate listed the SKU."
      >
        <Heatmap
          tone="bad"
          rows={a.bySku.map((row) => ({ id: row.id, label: row.label }))}
          columns={governorates.map((c) => ({ id: c.id, label: c.name }))}
          value={(skuId, governorateId) => a.gapAt(skuId, governorateId)}
          cellLabel={(skuId, governorateId, v) =>
            `${a.bySku.find((s) => s.id === skuId)?.label} · ${governorateName(governorateId)}: ${v} out of stock`
          }
        />
      </Card>
    </div>
  );
}
