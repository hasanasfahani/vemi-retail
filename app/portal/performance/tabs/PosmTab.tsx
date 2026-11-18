"use client";

import { LOCALE } from "@/lib/format";
import { asOf } from "@/lib/market/asOf";
import { useMemo } from "react";

/* POSM — is the brand supported at the point of sale.

   The weakest KPI in this market, and the cheapest to fix: the product
   is already on the shelf, the relationship already exists, and a rep
   with a boot full of material closes the gap in one visit. */

import { countDetail, rateBandDetail } from "@/lib/market/bandDetail";
import StatusChip from "@/components/market/ui/StatusChip";
import { Card, StatCard } from "@/components/market/ui";
import WatchEye from "@/components/market/WatchEye";
import KpiGapBar from "@/components/market/KpiGapBar";
import DownloadGaps from "@/components/market/DownloadGaps";
import RequestFollowUp from "@/components/market/RequestFollowUp";
import ShelfCard from "@/components/market/ShelfCard";
import { GapBars, RankedBars, SplitBars } from "@/components/market/charts";
import { posm } from "@/lib/market/performance";
import { posmTypes } from "@/lib/market";
import { rateBand } from "@/components/market/ui/health";
import { useTargets } from "@/components/market/useTargets";
import { issuesFor, scopeOf } from "@/lib/market/issues";
import type { MarketView } from "@/lib/market/filters";

export default function PosmTab({ view }: { view: MarketView }) {
  const targets = useTargets();
  const p = posm(view);

  /* The gaps this tab is about, under whatever filter is active —
     the same records the export writes and a follow-up request will
     carry, so the header, the file and the request cannot disagree. */
  const issues = useMemo(() => issuesFor(view, "posm"), [view]);
  const scope = useMemo(() => scopeOf(issues), [issues]);
  /* How the market is actually spread on this measure — the thing
     the headline average is worst at telling you. */
  const spread = useMemo(
    () => view.scores.map((s) => s.posm).filter((v): v is number => v !== null),
    [view]
  );
  const worstType = p.byType[p.byType.length - 1];

  const cardFor = (row: { posId: string; value: number }, caption: string) => {
    const outlet = view.outlets.find((o) => o.id === row.posId);
    if (!outlet) return null;
    return (
      <ShelfCard
        key={row.posId}
        outlet={outlet}
        cells={view.cells.filter((c) => c.posId === row.posId)}
        score={view.scores.find((s) => s.posId === row.posId)?.score}
        auditedAt={view.auditedAt.get(row.posId)}
        caption={`${caption} · ${row.value}% of material in place`}
      />
    );
  };

  /* ---------- what each chart found ---------- */
  const basis = { asOf: asOf(view.month), base: `${p.checked.toLocaleString(LOCALE)} material checks` };
  const typeLow = p.byType[p.byType.length - 1];
  const typeSoWhat = typeLow
    ? `${typeLow.label} is the material most often missing: present in ${typeLow.value}% of the outlets where it was checked.`
    : "No material was checked in this view.";
  const govMost = [...p.byGovernorate].sort((x, y) => y.missing - x.missing)[0];
  const govSoWhat = govMost
    ? `${govMost.label} has the most missing material (${govMost.missing.toLocaleString(LOCALE)} items), so a deployment run pays most there.`
    : "No governorate had material checked in this view.";
  const chLow = p.byChannel[p.byChannel.length - 1];
  const chSoWhat = chLow
    ? `${chLow.label} is furthest from the POSM target at ${chLow.value}%.`
    : "No channel had material checked in this view.";

  return (
    <div className="flex flex-col gap-6">
      <KpiGapBar
        label="POSM compliance"
        value={p.compliance}
        target={targets.posm}
        spread={spread}
        affectedPos={scope.affectedPos}
        issues={scope.issues}
        issueNoun="missing material"
        actions={
          <>
            <DownloadGaps kpi="posm" issues={issues} view={view} full={view} />
            <RequestFollowUp kpi="posm" issues={issues} view={view} />
          </>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Items checked"
          value={p.checked}
          watch={
            <WatchEye
              kpi="posm"
              scope={{}}
              value={view.kpi.posm}
              target={targets.posm}
              month={view.month}
              size="sm"
            />
          }
          explain="One check is one material type at one outlet — a cooler sticker and a shelf strip at the same outlet are two. Compliance divides by this, so an outlet where more material is agreed carries more weight."
          footnote="Material types checked across audited outlets"
        />
        <StatCard
          label="Stocked, unsupported"
          value={p.bare.length}
          band="critical"
          detail={countDetail({
            count: p.bare.length,
            total: view.posCount,
            of: "audited outlets",
            against: { label: "Carrying some material", count: view.posCount - p.bare.length },
            footnote:
              "The product is already on shelf and the relationship already exists. A rep with a boot full of material closes this in one visit.",
          })}
          explain="Outlets that have the brand in stock and carried no point-of-sale material at all when they were checked. Not a shortfall against a target — a complete absence."
          footnote="Outlets carrying the brand with no material at all — the cheapest gap in the file to close"
        />
        {/* Banded against the POSM target, not against each other. The
            best material in a failing category is still failing, and a
            tile calling it "strong" beside a badge calling it "needs
            attention" is the page arguing with itself. */}
        <StatCard
          label="Best material"
          value={p.byType[0]?.value ?? 0}
          unit="%"
          band={rateBand(p.byType[0]?.value ?? 0, targets.posm)}
          detail={rateBandDetail(p.byType[0]?.value ?? 0, targets.posm)}
          explain={`The material type present in the largest share of the outlets where it was checked. Banded against the ${targets.posm}% POSM target, not against the other materials — the best item in a failing category is still failing.`}
          footnote={p.byType[0]?.label}
        />
        <StatCard
          label="Weakest material"
          value={worstType?.value ?? 0}
          unit="%"
          band={rateBand(worstType?.value ?? 0, targets.posm)}
          detail={rateBandDetail(worstType?.value ?? 0, targets.posm)}
          explain={`The material type present in the smallest share of the outlets where it was checked, against the ${targets.posm}% target.`}
          footnote={worstType?.label}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Presence by material"
          lead="Where each type was checked, how often it was there."
          soWhat={typeSoWhat}
          {...basis}
          confidence="measured"
          action={
            <WatchEye
              kpi="posm"
              scope={{}}
              value={view.kpi.posm}
              target={targets.posm}
              month={view.month}
              size="sm"
            />
          }
          footnote={`Coolers, stands and displays are only checked in the formats that can take them — ${posmTypes
            .filter((t) => t.channels)
            .map((t) => t.name.toLowerCase())
            .join(", ")} are not expected in every outlet.`}
        >
          <RankedBars
            rows={p.byType.map((row) => ({
              id: row.id,
              label: row.label,
              value: row.value,
              meta: `${row.present.toLocaleString(LOCALE)} present of ${row.checked.toLocaleString(LOCALE)} checked`,
              trailing: (
                <StatusChip
                  band={rateBand(row.value, targets.posm)}
                  size="sm"
                  title={`${row.label}: where it was checked`}
                  detail={{
                    ...rateBandDetail(row.value, targets.posm),
                    footnote: `${row.present.toLocaleString(LOCALE)} present of ${row.checked.toLocaleString(LOCALE)} checked. The denominator counts only the outlets where this material is expected — a cooler is not missing from an outlet that could never take one.`,
                  }}
                />
              ),
            }))}
            max={100}
            par={targets.posm}
            unit="%"
          />
        </Card>

        <div className="flex flex-col gap-6">
          <Card
            title="Weakest governorates"
            lead="Where a deployment run would pay — how much is missing, not just the rate."
            soWhat={govSoWhat}
            {...basis}
            confidence="measured"
            footnote="Bar length is how many items were checked there, and the hollow part is what was missing. A place with a poor rate over eighty checks has fewer items missing than a middling one over four hundred, and a chart drawn in percentages ranks those the wrong way round for anyone loading a van."
          >
            <SplitBars
              presentLabel="Material present"
              missingLabel="Missing"
              rows={p.byGovernorate.map((row) => ({
                id: row.id,
                label: row.label,
                total: row.checked,
                present: row.checked - row.missing,
                watch: (
                  <WatchEye
                    kpi="posm"
                    scope={{ governorateId: row.id }}
                    value={row.value}
                    target={targets.posm}
                    month={view.month}
                    size="sm"
                  />
                ),
              }))}
            />
          </Card>

          <Card
            title="By channel"
            lead="Distance from the POSM target, format by format."
            soWhat={chSoWhat}
            {...basis}
            confidence="measured"
            footnote="Measured against the same target as everywhere else, so a format cannot look compliant by being compared only to its peers. This is the compliance question; the card beside it is the volume one."
          >
            <GapBars
              par={targets.posm}
              rows={p.byChannel.map((row) => ({
                id: row.id,
                label: row.label,
                value: row.value,
                watch: (
                  <WatchEye
                    kpi="posm"
                    scope={{ channel: row.id }}
                    value={row.value}
                    target={targets.posm}
                    month={view.month}
                    size="sm"
                  />
                ),
              }))}
            />
          </Card>
        </div>
      </div>

      <section>
        <h2 className="vm-h2 mb-4 text-text">
          Best supported outlets
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {p.best.map((row) => cardFor(row, "Fully supported"))}
        </div>
      </section>

      <section>
        <h2 className="vm-h2 mb-4 text-text">
          Least supported outlets
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {p.worst.map((row) => cardFor(row, "No material"))}
        </div>
      </section>
    </div>
  );
}
