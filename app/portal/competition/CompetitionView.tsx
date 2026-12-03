"use client";

/* PAGE 3 · Competition — the same month, read as a contest.

   One deliberate departure from the rest of the portal: this page
   ignores the global BRAND filter. A brand comparison with five of six
   brands filtered out is not a comparison, and silently returning a
   one-row scoreboard would look like a bug. The header still shows the
   filter; this page says out loud that it is not applying it. */

import { LOCALE } from "@/lib/format";
import { PageHeader } from "@/components/vemi/PageHeader";
import SectionHead from "@/components/market/SectionHead";
import { asOf, monthShort } from "@/lib/market/asOf";
import { SegmentedControl } from "@/components/vemi/SegmentedControl";
import { useMemo, useState, Fragment } from "react";
import PageShell from "@/components/market/PageShell";
import { useTargets } from "@/components/market/useTargets";
import PosDrawer from "@/components/market/PosDrawer";
import InsightCard from "@/components/market/InsightCard";
import WatchEye from "@/components/market/WatchEye";
import { KPI_NAME } from "@/lib/market/kpiLabels";
import { countDetail } from "@/lib/market/bandDetail";
import InsightDrawer from "@/components/market/InsightDrawer";
import { useDecisions } from "@/components/market/useDecisions";
import type { DecisionInsight } from "@/lib/market/insightModel";
import MarketMap, { type MapPoint } from "@/components/market/map/MarketMap";
import { Card, EmptyState, InfoTip, StatCard, Tabs } from "@/components/market/ui";
import Bar from "@/components/market/ui/Bar";
import {
  BubbleScatter, ChartLegend, GapBars, StackedBars, brandColor, brandSwatch, orderedBrands, brandSeries, threeSeriesRows, SERIES3, keyCompetitor, brandOutline,
} from "@/components/market/charts";
import {
  byRetailer, districtLeads, pricePosition, scoreboard,
  type BrandRow,
} from "@/lib/market/competition";
import { shelf } from "@/lib/market/performance";
import { applyFilters, type MarketView } from "@/lib/market/filters";
import { brandName, governorateName, clientBrand, contract, portfolioBrands } from "@/lib/market";
import type { MonthData } from "@/lib/market/types";

export default function CompetitionView() {
  return (
    <PageShell>
      {(view, _search, data) => <Competition view={view} data={data} />}
    </PageShell>
  );
}

function Competition({ view, data }: { view: MarketView; data: MonthData }) {
  /* Re-derived without the brand and SKU filters — see the note above.
     Outlet-level filters (city, channel, retailer) still apply, because
     narrowing WHERE you are comparing is exactly what this page is for. */
  const all = useMemo(
    () => applyFilters({ ...view.filters, brands: [], skus: [] }, data),
    [view.filters, data]
  );
  const narrowed = view.filters.brands.length > 0 || view.filters.skus.length > 0;

  const targets = useTargets();
  const [battle, setBattle] = useState("governorate");
  /* Plan D2: three series by default, the portfolio split on request. */
  const [split, setSplit] = useState(false);
  const [openPos, setOpenPos] = useState<string | null>(null);
  const [openInsight, setOpenInsight] = useState<DecisionInsight | null>(null);

  const rows = useMemo(() => scoreboard(all), [all]);
  const bubbles = useMemo(() => pricePosition(all), [all]);
  const leads = useMemo(() => districtLeads(all), [all]);
  /* Computed on `all`, the same view the charts above use, so a card
     and the chart it sits under can never disagree about a share.

     Selected on the BENCHMARK rather than on the outcome label: a
     finding measured against a rival belongs here whatever the chip on
     the Insights page happens to be called this quarter. One test
     pins the two selections equal. */
  const report = useDecisions(all);
  const competitive = useMemo(
    () => report.cards.filter((i) => i.benchmark === "rival"),
    [report]
  );
  const s = useMemo(() => shelf(all), [all]);
  const retailers = useMemo(() => byRetailer(all), [all]);

  const client = rows.find((r) => r.isClient)!;
  const leader = rows[0];
  const ordered = orderedBrands();
  const series = brandSeries(split);

  const battleData = threeSeriesRows(
    battle === "governorate" ? s.byGovernorate : battle === "channel" ? s.byChannel : retailers
  );

  const points = useMemo<MapPoint[]>(
    () =>
      leads.map((lead) => ({
        id: lead.id,
        name: `${lead.district}, ${governorateName(lead.governorateId)}`,
        lat: lead.lat,
        lng: lead.lng,
        value: lead.leaderShare,
        band: lead.leaderId === clientBrand.id ? "strong" : "critical",
        color: brandColor(lead.leaderId),
        /* Area, not radius, carries the facing count — doubling a
           radius would quadruple the ink for twice the evidence. */
        radius: Math.max(7, Math.min(26, Math.sqrt(lead.facings) / 3.2)),
        meta: `${brandName(lead.leaderId)} leads at ${lead.leaderShare}% · ${clientBrand.name} ${lead.clientShare}% · ${lead.outlets} audited outlets`,
      })),
    [leads]
  );

  const clientLeads = leads.filter((l) => l.leaderId === clientBrand.id).length;

  /* ---------- the page's words, from the same rows as the charts ---------- */
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const scopeName =
    view.filters.governorates.length === 1 ? governorateName(view.filters.governorates[0]) : contract.country;
  /* The headline compares brands and "Shelf battle" compares the whole
     portfolio, and both are true at once: Brand A trails Competitor X while
     the portfolio out-shelves it. Each sentence names what it compares,
     or the page reads as contradicting itself (docs/PORTAL-UX-PLAN.md T5). */
  const headline = leader.isClient
    ? `${clientBrand.name}, the brand, leads the shelf in ${scopeName} at ${client.share}%, and leads ${clientLeads} of ${leads.length} districts.`
    : `${leader.name} holds ${r1(leader.share - client.share)} pts more of the shelf than ${clientBrand.name}, the brand, in ${scopeName}; ${clientBrand.name} leads ${clientLeads} of ${leads.length} districts.`;
  const portfolio = `your portfolio (${portfolioBrands.map((b) => b.name).join(", ")})`;
  const basis = { asOf: asOf(all.month), base: `${all.posCount.toLocaleString(LOCALE)} outlets` };
  const battleWorst = [...battleData].sort((x, y) => (x.portfolio - x.competitor) - (y.portfolio - y.competitor))[0];
  const battleSoWhat = battleWorst
    ? battleWorst.portfolio < battleWorst.competitor
      ? `The widest gap is ${battleWorst.label}: ${portfolio} holds ${battleWorst.portfolio}% of the fixture against ${keyCompetitor.name}'s ${battleWorst.competitor}%.`
      : `${portfolio[0].toUpperCase()}${portfolio.slice(1)} out-shelves ${keyCompetitor.name} in every ${battle === "retailer" ? "retailer group" : battle}; the closest is ${battleWorst.label}.`
    : "No facings were measured in this view.";
  const byIndex = [...rows].sort((a, b) => a.priceIndex - b.priceIndex);
  const cheapest = byIndex[0];
  const dearest = byIndex[byIndex.length - 1];
  const priceSoWhat = `${client.name} sits at a price index of ${client.priceIndex} with ${client.share}% of the shelf; ${leader.isClient ? `${rows[1]?.name ?? "the next brand"} holds ${rows[1]?.share ?? 0}%` : `${leader.name} holds ${leader.share}% at ${leader.priceIndex}`}.`;
  const indexSoWhat = cheapest && dearest
    ? `${dearest.name} is the most premium at ${dearest.priceIndex} and ${cheapest.name} the most value at ${cheapest.priceIndex}; ${client.name} is at ${client.priceIndex}.`
    : "No prices were read in this view.";
  const rivalLeads = new Map<string, number>();
  for (const l of leads) if (l.leaderId !== clientBrand.id) rivalLeads.set(l.leaderId, (rivalLeads.get(l.leaderId) ?? 0) + 1);
  const topRival = [...rivalLeads.entries()].sort((a, b) => b[1] - a[1])[0];
  const leadsSoWhat = `${clientBrand.name} leads ${clientLeads} of ${leads.length} districts${
    topRival ? `; ${brandName(topRival[0])} leads ${topRival[1]}` : ""
  }.`;

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`${scopeName} · ${contract.category} · ${monthShort(all.month)}`}
        title={headline}
        description="Where your brands win and lose the shelf against every rival, on price, presence and position."
      />
      {narrowed && (
        <p className="rounded-[14px] bg-panel px-4 py-3 text-sm text-text">
          The brand and SKU filters do not apply on this page — a comparison needs every brand in
          it. City, channel and retailer filters are applied as normal.
        </p>
      )}
      </div>

      {/* ---------- A · scoreboard ---------- */}
      <section>
        <SectionHead
          icon="competition"
          title="Competitive scoreboard"
          lead="Every brand measured the same way, on the same outlets and facings."
          info={
            <InfoTip label="How the scoreboard is measured">
              Every figure on a brand card divides by the same audited outlets and the same
              measured facings, so the client gets no favourable denominator. Availability counts
              listed lines found in stock; shelf share is the brand&rsquo;s facings over all
              facings in the fixture.
            </InfoTip>
          }
          actions={
            <span className="text-xs text-text-muted">
              {all.posCount.toLocaleString(LOCALE)} audited outlets · {all.totalFacings.toLocaleString(LOCALE)} facings
            </span>
          }
        />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rows.slice(0, 3).map((row) => (
            <ScoreCard key={row.id} row={row} leader={leader} month={all.month} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* ACROSS THE WHOLE PANEL, and the label has to say so.

            The competitive findings below report gaps CITY BY CITY, and
            they only speak where a gap clears that city's own detection
            floor — so the cities where the client holds its own produce
            no card at all. The result is a national figure sitting
            above a row of larger city figures, which reads as a
            contradiction unless the scopes are named. */}
        <StatCard
          label="Shelf gap to leader, nationally"
          confidence="measured"
          value={leader.isClient ? 0 : Math.round((leader.share - client.share) * 10) / 10}
          unit="pt"
          band={leader.isClient ? "strong" : "attention"}
          explain={`Every facing counted across all ${all.posCount.toLocaleString(LOCALE)} audited outlets, the leading brand's share minus ${clientBrand.name}'s. One national figure — the findings below are per governorate, and only appear where a gap clears that governorate's own detection floor, so the cities where ${clientBrand.name} holds its own never pull this row down.`}
          detail={{
            lead: leader.isClient
              ? `${clientBrand.name} leads the fixture nationally.`
              : `${leader.name} holds ${Math.round((leader.share - client.share) * 10) / 10}pt more of the national fixture than ${clientBrand.name}.`,
            rows: [
              { label: leader.name, value: `${leader.share}%` },
              { label: clientBrand.name, value: `${client.share}%`, here: true },
              { label: "Gap", value: `${Math.round((leader.share - client.share) * 10) / 10}pt` },
              { label: "Contracted par", value: `${targets.shelfShare}%` },
              { label: "Outlets measured", value: all.posCount.toLocaleString(LOCALE) },
            ],
            footnote:
              "A national average across governorates of very different sizes. Baghdad contributes far more facings than Karbala, so this leans toward the large markets.",
          }}
          watch={
            <WatchEye
              kpi="shelfShare"
              scope={{}}
              value={client.share}
              target={targets.shelfShare}
              month={all.month}
              size="sm"
            />
          }
          footnote={
            leader.isClient
              ? `${clientBrand.name} leads the fixture across every audited outlet`
              : `${leader.name} at ${leader.share}% vs ${client.share}% across all ${all.posCount.toLocaleString(LOCALE)} audited outlets — individual governorates run wider and narrower than this`
          }
        />
        <StatCard
          label="Districts led"
          confidence="measured"
          value={clientLeads}
          band={clientLeads > leads.length / 2 ? "strong" : "attention"}
          explain={`Districts where ${clientBrand.name} holds more of the fixture than any other brand. Districts with fewer than three audited outlets are excluded: one shop's shelf is not a district's position.`}
          detail={countDetail({
            count: clientLeads,
            total: leads.length,
            of: "districts with enough coverage to judge",
            against: { label: "Led by a rival", count: leads.length - clientLeads },
            footnote:
              "A count of places, not of volume. Leading many small districts and losing a few large ones can still leave the national share behind.",
          })}
          watch={
            <WatchEye
              kpi="districtsLed"
              scope={{}}
              value={clientLeads}
              /* More than half the districts with enough coverage to
                 judge — the same bar the tile bands itself on. */
              target={Math.ceil(leads.length / 2)}
              month={all.month}
              size="sm"
            />
          }
          footnote={`of ${leads.length} districts with at least three audited outlets`}
        />
        <StatCard
          label="Promotion presence"
          confidence="measured"
          value={client.promo}
          unit="%"
          band={client.promo >= leader.promo ? "strong" : "attention"}
          explain="The share of audited outlets where a promotion for the brand was observed on the visit. Counted in outlets rather than facings — a promotion is either running at an outlet or it is not, and converting that to a share of shelf would be inventing a denominator."
          detail={{
            lead: `${clientBrand.name} was promoting in ${client.promo}% of audited outlets against ${leader.name} at ${leader.promo}%.`,
            rows: [
              { label: leader.name, value: `${leader.promo}%` },
              { label: clientBrand.name, value: `${client.promo}%`, here: true },
              { label: "Difference", value: `${Math.round((client.promo - leader.promo) * 10) / 10}pt` },
              { label: "Outlets audited", value: all.posCount.toLocaleString(LOCALE) },
            ],
            footnote:
              "Banded against the rival rather than a target: the audit sets no contracted promotion coverage, so the only honest comparison is what the competition is doing.",
          }}
          watch={
            <WatchEye
              kpi="promo"
              scope={{}}
              value={client.promo}
              /* No contracted promotion coverage exists, so the target
                 is the rival's own figure — matching what the tile
                 bands itself against. */
              target={leader.promo}
              month={all.month}
              size="sm"
            />
          }
          footnote={`${leader.name} runs one in ${leader.promo}% of audited outlets`}
        />
        <StatCard
          label="Eye-level conversion"
          confidence="measured"
          value={client.visibility}
          unit="%"
          explain={`Of ${clientBrand.name}'s own facings, the share sitting at eye level rather than above or below it. It says how well shelf space is converted into visibility, which is a different question from how much space there is — a brand can hold a large fixture badly.`}
          detail={{
            lead: `${client.visibility}% of ${clientBrand.name} facings sit at eye level, against ${leader.visibility}% of ${leader.name}'s.`,
            rows: [
              { label: leader.name, value: `${leader.visibility}%` },
              { label: clientBrand.name, value: `${client.visibility}%`, here: true },
              { label: "Difference", value: `${Math.round((client.visibility - leader.visibility) * 10) / 10}pt` },
            ],
            footnote:
              "No band on this tile: the audit sets no contracted eye-level share, so there is nothing to call strong or weak. The rival's figure is the only yardstick available.",
          }}
          watch={
            <WatchEye
              kpi="visibility"
              scope={{}}
              value={client.visibility}
              target={leader.visibility}
              month={all.month}
              size="sm"
            />
          }
          footnote={`Share of ${clientBrand.name} facings at eye level · ${leader.name} ${leader.visibility}%`}
        />
      </div>

      {/* ---------- B · shelf battle ---------- */}
      <Card
        title="Shelf battle"
        lead="Share of measured facings, 100% stacked."
        soWhat={battleSoWhat}
        {...basis}
        confidence="measured"
        table={{ columns: [battle === "retailer" ? "Retailer group" : battle === "channel" ? "Channel" : "Governorate", "Your portfolio", keyCompetitor.name, "Others"], numeric: [false, true, true, true], rows: battleData.map((r) => [String(r.label), `${r.portfolio}%`, `${r.competitor}%`, `${r.others}%`]) }}
        action={
          <div className="flex flex-col items-end gap-3">
            <SegmentedControl
              ariaLabel="Brand detail"
              size="sm"
              value={split ? "split" : "grouped"}
              onChange={(v) => setSplit(v === "split")}
              options={[
                { value: "grouped", label: "Portfolio" },
                { value: "split", label: "Split portfolio" },
              ]}
            />
            {split ? (
              /* Split: every brand, each eye under the name it belongs
                 to, so the reader never counts along a row of eyes. */
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
              {ordered.map((b) => (
                <span key={b.id} className="flex flex-col items-center gap-0.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={brandSwatch(b.id)}
                      aria-hidden
                    />
                    {b.name}
                  </span>
                  <WatchEye
                    kpi="shelfShare"
                    scope={{ brandId: b.id }}
                    value={rows.find((r) => r.id === b.id)?.share ?? 0}
                    target={targets.shelfShare}
                    month={all.month}
                    size="sm"
                  />
                </span>
              ))}
            </div>
            ) : null}
          </div>
        }
        legend={split ? undefined : <ChartLegend items={SERIES3.map((x) => ({ id: x.key, name: x.name, color: x.color }))} />}
        footnote="Retailer groups exclude independents — the absence of a group is not a group, and including it would make it the biggest one on the chart."
      >
        <div className="mb-3">
          <Tabs
            tabs={[
              { id: "governorate", label: "By governorate" },
              { id: "channel", label: "By channel" },
              { id: "retailer", label: "By retailer group", count: retailers.length },
            ]}
            active={battle}
            onChange={setBattle}
          />
        </div>
        <StackedBars data={battleData} series={series} max={100} height={battle === "retailer" ? 260 : 250} />
      </Card>

      {/* ---------- C · price position ---------- */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Card
          title="Price against shelf"
          lead="Average observed price, share of shelf, and availability as the bubble."
          soWhat={priceSoWhat}
          {...basis}
          confidence="measured"
          footnote={`Price in ${contract.currency}. A brand sitting low and left is buying nothing with its discount; high and right is a premium position that is holding.`}
        >
          <BubbleScatter
            points={bubbles}
            xLabel={`Average price (${contract.currency})`}
            yLabel="Share of shelf"
          />
        </Card>

        <Card
          title="Price position"
          lead="Indexed on the category average across every reading."
          soWhat={indexSoWhat}
          {...basis}
          confidence="measured"
          footnote="Bars run out from the 100 index — left is a value position, right is a premium one. Drawn from par rather than from zero because the distance from the category is the whole question, and a bar starting at zero draws that part smallest."
        >
          {/* 100 is the category average, not a target, so the bars are not
              judged: no green or yellow, the client in its own colour and
              rivals neutral (docs/PORTAL-UX-PLAN.md V4). The side of the
              line and the signed figure carry the direction. */}
          <GapBars
            par={100}
            unit=""
            parLabel="the category average"
            rows={rows.map((row) => ({
              id: row.id,
              label: row.name,
              value: row.priceIndex,
              color: row.isClient ? "var(--vm-chart-1)" : undefined,
              /* Every brand, not only the client: a rival drifting to a
                 premium position is exactly the thing worth watching. */
              watch: (
                <WatchEye
                  kpi="priceIndex"
                  scope={{ brandId: row.id }}
                  value={row.priceIndex}
                  target={100}
                  month={all.month}
                  size="sm"
                />
              ),
            }))}
          />
        </Card>
      </div>

      {/* ---------- D · who leads where ---------- */}
      <Card
        title="Who leads where"
        soWhat={leadsSoWhat}
        asOf={basis.asOf}
        base={`${leads.length} districts`}
        confidence="measured"
        lead={`${leads.length} districts with at least three audited outlets, coloured by the brand holding the most shelf.`}
        legend={
          <ChartLegend
            items={ordered
              .filter((b) => leads.some((l) => l.leaderId === b.id))
              .map((b) => ({ id: b.id, name: b.name, color: brandColor(b.id), outline: brandOutline(b.id) }))}
          />
        }
        footnote="Bubble area is the facings measured in that district, so a big bubble is a big fixture rather than a big claim. Districts with fewer than three audited outlets are left off: one shop's shelf is a thin basis for saying who is winning an area."
      >
        <MarketMap points={points} unit="%" height={440} cluster={false} />
      </Card>

      {/* ---------- E · competitive findings ---------- */}
      <section>
        <SectionHead
          icon="flag"
          title="Competitive findings"
          lead="Everything the audit measured against a rival rather than a target."
        />
        {competitive.length === 0 ? (
          <Card>
            <EmptyState
              title="No competitive finding clears its floor in this scope"
              lead="A gap is only reported where this panel could have seen it. Narrow the filters less, or look at the charts above for the underlying position."
            />
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {competitive.map((insight) => (
              <InsightCard
                key={insight.id}
                insight={insight}
                onOpen={setOpenInsight}
                childCount={report.children.get(insight.id)?.length ?? 0}
              />
            ))}
          </div>
        )}
      </section>

      <InsightDrawer
        insight={openInsight}
        view={all}
        childrenFindings={openInsight ? report.children.get(openInsight.id) ?? [] : []}
        onClose={() => setOpenInsight(null)}
        onOpenPos={setOpenPos}
      />
      <PosDrawer posId={openPos} view={all} onClose={() => setOpenPos(null)} />
    </div>
  );
}

/* One brand's card. Every measure is computed the same way for every
   brand — the client gets no favourable denominator. */
function ScoreCard({ row, leader, month }: { row: BrandRow; leader: BrandRow; month: string }) {
  const targets = useTargets();
  /* `kpi` is set only where the watchlist can find the figure again
     next cycle. Facings per outlet and secondary displays have no
     watchable measure behind them yet, so those two rows carry no eye
     rather than an eye that pins something else. */
  const measures = [
    { label: KPI_NAME.availability, value: row.availability, unit: "%", max: 100, par: targets.availability, kpi: "availability" as const },
    { label: KPI_NAME.shelfShare, value: row.share, unit: "%", max: 60, par: targets.shelfShare, kpi: "shelfShare" as const },
    { label: "Facings per outlet", value: row.perOutlet, unit: "", max: 90, kpi: null },
    { label: "Eye-level share", value: row.visibility, unit: "%", max: 100, kpi: "visibility" as const },
    { label: "Promotion presence", value: row.promo, unit: "%", max: 50, kpi: "promo" as const },
    { label: "Secondary displays", value: row.display, unit: "%", max: 30, kpi: null },
  ];

  return (
    <article
      className={`flex min-w-0 flex-col rounded-[24px] bg-surface p-6 ${
        row.isClient ? "ring-2 ring-chart-1" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={brandSwatch(row.id)}
              aria-hidden
            />
            {/* Words never split: "Competitor X" broke at its hyphen beside
                the "Category leader" pill. */}
            <h3 className="text-lg font-bold tracking-[-0.015em] text-text">
              {row.name.split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="whitespace-nowrap">{word}</span>
                </Fragment>
              ))}
            </h3>
          </div>
          <p className="mt-0.5 truncate text-sm text-text-muted">{row.owner}</p>
        </div>
        {/* Roles, not health: neutral pills rather than band chips. */}
        {row.isClient ? (
          <span className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-primary-tint px-[11px] text-[12.5px] font-medium text-text">
            Your brand
          </span>
        ) : row.id === leader.id ? (
          <span className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-track px-[11px] text-[12.5px] font-medium text-text">
            Category leader
          </span>
        ) : null}
      </div>

      <dl className="mt-4 flex flex-col gap-3">
        {measures.map((m) => (
          <div key={m.label} className="flex items-center gap-2">
            {/* The control leads the row, so the eyes form one column
                down the card's left edge instead of interrupting the
                run from bar to figure. The two rows with no watchable
                measure hold the same width open, or their labels would
                step out of line with the rest. */}
            <span className="flex h-5 w-5 shrink-0 items-center justify-center">
              {m.kpi && (
                <WatchEye
                  kpi={m.kpi}
                  scope={{ brandId: row.id }}
                  value={m.value}
                  target={m.par ?? m.value}
                  month={month}
                  size="sm"
                />
              )}
            </span>
            <dt className="w-[120px] shrink-0 text-sm text-text">{m.label}</dt>
            <Bar value={m.value} max={m.max} par={m.par} color={brandColor(row.id)} label={`${row.name} ${m.label}`} />
            <dd className="mono w-[52px] shrink-0 text-right text-sm font-semibold text-text">
              {m.value}
              {m.unit}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 border-t border-line pt-3 text-xs text-text-muted">
        {row.outlets.toLocaleString(LOCALE)} outlets stocking · {row.facings.toLocaleString(LOCALE)} facings ·
        price index {row.priceIndex}
      </p>
    </article>
  );
}
