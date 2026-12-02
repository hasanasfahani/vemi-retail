"use client";

import { LOCALE } from "@/lib/format";
import { useMemo } from "react";

/* AVAILABILITY — is the product on the shelf where it is listed.

   Listings are the denominator throughout, never outlets: an outlet
   that never carried Brand A 2.25L has not "run out" of it, and counting
   it as a failure would make the range look like a supply problem. */

import WatchEye from "@/components/market/WatchEye";
import { KPI_NAME } from "@/lib/market/kpiLabels";
import { Card } from "@/components/market/ui";
import KpiGapBar from "@/components/market/KpiGapBar";
import DownloadGaps from "@/components/market/DownloadGaps";
import RequestFollowUp from "@/components/market/RequestFollowUp";
import { DotPlot, Heatmap, ShareDonut, brandColor, rateScale } from "@/components/market/charts";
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
  /* One scale for the tab's three dot plots, so a governorate, a format
     and a SKU can be read against each other (docs/PORTAL-UX-PLAN.md V1). */
  const scale = rateScale(
    [
      ...a.byGovernorate.map((r) => r.value),
      ...a.byChannel.flatMap((r) => [r.client, r.category]),
      ...a.bySku.map((r) => r.value),
    ],
    targets.availability
  );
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
  /* The heat map reads RATES (V3). The finding names the worst rate and,
     where it differs, the biggest count, so the reader sees why Baghdad
     used to top the old count map. */
  let hot = { sku: "", gov: "", rate: 0, n: 0, listed: 0 };
  let most = { gov: "", n: 0 };
  for (const sku of a.bySku)
    for (const g of governorates) {
      const rate = a.gapRateAt(sku.id, g.id) ?? 0;
      const n = a.gapAt(sku.id, g.id) ?? 0;
      if (rate > hot.rate) hot = { sku: sku.label, gov: g.name, rate, n, listed: a.listedAt(sku.id, g.id) ?? 0 };
      if (n > most.n) most = { gov: g.name, n };
    }
  const heatSoWhat = hot.rate
    ? `${hot.sku} in ${hot.gov} has the highest empty rate (${hot.rate}%, ${hot.n} of ${hot.listed} listings); start the route there.${
        most.gov && most.gov !== hot.gov
          ? ` ${most.gov} has the most empty listings (${most.n}) because it has the most listings.`
          : ""
      }`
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

      {/* No row of stat tiles: the header card above already carries the gap,
    the outlets affected and the issues, and "Outlets audited" and the
    execution score belong to the dashboard (docs/PORTAL-UX-PLAN.md C4). */}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Availability by governorate" lead="Client listings on shelf, per governorate." soWhat={govSoWhat} {...basis} confidence="measured" footnote={`Each dot is the share of client listings found in stock; the dark line marks the ${targets.availability}% target. The scale starts at ${scale.min}%, not zero, so a gap of a point or two can be seen.`}>
          <DotPlot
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
              meta: `${row.listings.toLocaleString(LOCALE)} listings · ${row.outlets.toLocaleString(LOCALE)} outlets`,
            }))}
            min={scale.min}
            max={scale.max}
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
          footnote={`Each row is a format: the filled dot is ${clientBrand.name}, the hollow one every other brand in that format, joined by the gap. The scale starts at ${scale.min}%, not zero. A rate is only good or bad relative to what everyone else in that format achieves.`}
          table={{ columns: ["Channel", clientBrand.name, "Rest of category"], numeric: [false, true, true], rows: a.byChannel.map((r) => [r.label, `${r.client}%`, `${r.category}%`]) }}
        >
          {/* A dot plot rather than grouped bars (docs/PORTAL-UX-PLAN.md V1, V2):
              bars from zero drew 88.7% and 91.1% at the same height, and the
              legend ran off the card. Each format is a row, so its eye sits on
              the row again. */}
          <DotPlot
            rows={a.byChannel.map((row) => ({
              id: row.id,
              label: row.label,
              value: row.client,
              reference: row.category,
              meta: `${row.listings.toLocaleString(LOCALE)} listings`,
              watch: (
                <WatchEye
                  kpi="availability"
                  scope={{ channel: row.id }}
                  value={row.client}
                  target={targets.availability}
                  month={view.month}
                  size="sm"
                />
              ),
              trailing: <span className="mono w-[3.5rem] shrink-0 text-right text-xs text-text-muted">{row.category}%</span>,
            }))}
            min={scale.min}
            max={scale.max}
            par={targets.availability}
            unit="%"
            valueLabel={clientBrand.name}
            referenceLabel="Rest of category"
          />
        </Card>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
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
              color: brandColor("brand-a"),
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
            min={scale.min}
            max={scale.max}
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
        lead="Out-of-stock rate by SKU and governorate."
        soWhat={heatSoWhat}
        {...basis}
        confidence="measured"
        footnote="Each cell is the share of that SKU's listings in that governorate found empty on the visit, with the count beneath; darker is a higher rate. A dash means no audited outlet in that governorate listed the SKU."
      >
        {/* A rate on one neutral hue (docs/PORTAL-UX-PLAN.md V3). A count
            map was a map of where the listings are; and no threshold sets
            what rate is "red" here, so the cells show magnitude and leave
            the verdict to the finding above. */}
        <Heatmap
          tone="neutral"
          unit="%"
          decimals={1}
          rows={a.bySku.map((row) => ({ id: row.id, label: row.label }))}
          columns={governorates.map((c) => ({ id: c.id, label: c.name }))}
          value={(skuId, governorateId) => a.gapRateAt(skuId, governorateId)}
          sub={(skuId, governorateId) => {
            const listed = a.listedAt(skuId, governorateId);
            return listed ? `${a.gapAt(skuId, governorateId) ?? 0} of ${listed}` : null;
          }}
          cellLabel={(skuId, governorateId, v) =>
            `${a.bySku.find((s) => s.id === skuId)?.label} · ${governorateName(governorateId)}: ${v}% empty, ${a.gapAt(skuId, governorateId) ?? 0} of ${a.listedAt(skuId, governorateId) ?? 0} listings`
          }
        />
      </Card>
    </div>
  );
}
