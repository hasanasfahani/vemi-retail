/* ============================================================
   THE MONTHLY REPORT.

   One assembled object: coverage, score, KPIs, risks, opportunities,
   the competitive summary and the recommended actions. Every part is
   pulled from the same modules the interactive pages use — the report
   is a VIEW of the month, not a second calculation of it, so a figure
   in the report and the same figure on the dashboard cannot drift.

   It also builds the CSV. "Export Excel" downloads the report's own
   numbers rather than a toast, because a client who asks for the
   figures should get the figures.
   ============================================================ */

import { LOCALE } from "./format";
import { paceOf, type MarketContext } from "./context";
import { KPI_NAME } from "./kpiLabels";
import type { MarketView } from "./filters";
import { decide, topCards, OUTCOME_LABEL, type DecisionInsight } from "./insightModel";
import { generateInsights, type Insight } from "./insights";
import { scoreboard, type BrandRow } from "./competition";
import { availability, movement, posm, shelf } from "./performance";
import { governorateHealth } from "./governorateHealth";
import { economicsOf, formatIqd } from "./economics";
import { scoreBand, rateBand, type Band } from "./bands";

export type ReportKpi = {
  id: string;
  label: string;
  value: number;
  unit: string;
  target: number;
  delta: number;
  floor: number;
  band: Band;
};

export type Report = {
  month: string;
  monthLabel: string;
  coverage: {
    contracted: number;
    audited: number;
    pct: number;
    remaining: number;
    daysRemaining: number;
    perDaySoFar: number;
    perDayRequired: number;
    onTrack: boolean;
  };
  score: { value: number; band: Band; target: number };
  kpis: ReportKpi[];
  risks: DecisionInsight[];
  opportunities: Insight[];
  exposed: number;
  competitive: BrandRow[];
  governorates: { id: string; label: string; score: number; outlets: number; band: Band }[];
  recommended: DecisionInsight[];
};

export function buildReport(view: MarketView): Report {
  const { contract, monthLabel } = view.ctx;
  const targets = view.ctx.targets();
  const insights = generateInsights(view);
  const a = availability(view);
  const s = shelf(view);
  const p = posm(view);
  const board = scoreboard(view);

  const kpi = (
    id: string,
    label: string,
    value: number,
    target: number,
    key: Parameters<typeof movement>[1],
    unit = "%"
  ): ReportKpi => {
    const move = movement(view, key);
    return {
      id, label, value, unit, target,
      delta: move.delta,
      floor: move.floor,
      band: rateBand(value, target),
    };
  };


  /* Risks are the findings that threaten a number; opportunities are
     the ones with money attached. A finding can be both, and the
     report says so rather than picking one and hiding the other.

     Risks are ranked as the Insights page ranks them: single outlets
     folded into the market finding that covers them, then priority,
     one card per rule first. Taking the critical findings in detection
     order put "3 Brand A lines empty at Karrada Supermarket 073" (2,160
     facing-days) beside a 547,860 facing-day market finding, so the
     report and the portal disagreed on what matters most
     (docs/PORTAL-UX-PLAN.md J4). */
  const decisions = decide(insights.all, view);
  const risks = topCards(
    {
      ...decisions,
      cards: decisions.cards.filter((i) => i.direction === "risk" && i.severity === "critical"),
    },
    5
  );
  const opportunities = insights.all
    .filter((i) => i.money !== null && i.money > 0)
    .sort((x, y) => (y.money ?? 0) - (x.money ?? 0))
    .slice(0, 5);

  return {
    month: view.month,
    monthLabel: monthLabel(view.month),
    coverage: {
      contracted: view.inScopeCount,
      audited: view.posCount,
      pct: view.coveragePct,
      remaining: view.notAuditedCount,
      daysRemaining: contract.daysRemaining,
      ...paceOf(view.posCount, view.notAuditedCount, contract.daysElapsed, contract.daysRemaining),
    },
    score: {
      value: view.kpi.score,
      band: scoreBand(view.kpi.score),
      target: targets.score,
    },
    kpis: [
      kpi("availability", KPI_NAME.availability, a.rate, targets.availability, "availability"),
      kpi("share", KPI_NAME.shelfShare, s.clientShare, targets.shelfShare, "shelfShare"),
      kpi("assortment", KPI_NAME.assortment, view.kpi.assortment, targets.assortment, "assortment"),
      kpi("price", KPI_NAME.price, view.kpi.price, targets.price, "price"),
      kpi("posm", KPI_NAME.posm, p.compliance, targets.posm, "posm"),
    ],
    risks,
    opportunities,
    exposed: opportunities.reduce((sum, i) => sum + (i.money ?? 0), 0),
    competitive: board,
    /* The governorate cards' own composite (plan D9), so the report a
       client forwards says what the dashboard says. It used to average
       the outlets' scores, the definition D9 retired, and showed Basra,
       Erbil and Nineveh at 83 while the dashboard said 85, 85 and 87
       (docs/PORTAL-UX-PLAN.md T3). */
    governorates: governorateHealth(view)
      .map((city) => ({
        id: city.governorateId,
        label: city.name,
        score: city.score,
        outlets: city.outlets,
        band: scoreBand(city.score),
      }))
      .sort((x, y) => y.score - x.score),
    recommended: topCards(decisions, 5),
  };
}

/* ---------- the CSV ----------

   Sectioned rather than one flat table, because the report is not one
   table: coverage, KPIs, governorates, risks and opportunities are different
   shapes, and flattening them into shared columns would produce a file
   full of empty cells. */
export function reportCsv(ctx: MarketContext, report: Report): string {
  const { governorateName, contract } = ctx;
  const impactAssumption = economicsOf(ctx).assumption;
  const rows: (string | number)[][] = [];
  const section = (title: string, header: (string | number)[]) => {
    rows.push([]);
    rows.push([title]);
    rows.push(header);
  };

  rows.push([`${contract.client} — ${contract.brand} ${contract.country}`]);
  rows.push([`${contract.category} retail execution, ${report.monthLabel}`]);

  section("Coverage", ["Contracted", "Audited", "Coverage %", "Remaining", "Days left"]);
  rows.push([
    report.coverage.contracted,
    report.coverage.audited,
    report.coverage.pct,
    report.coverage.remaining,
    report.coverage.daysRemaining,
  ]);

  section("Market score", ["Execution score", "Target"]);
  rows.push([report.score.value, report.score.target]);

  section("KPIs", ["KPI", "Value", "Unit", "Target", "Change vs last month", "Detection floor"]);
  for (const k of report.kpis) {
    rows.push([k.label, k.value, k.unit, k.target, k.delta, k.floor]);
  }

  section("Governorates", ["Governorate", "Execution score", "Outlets audited"]);
  for (const c of report.governorates) rows.push([c.label, c.score, c.outlets]);

  section("Competitive summary", [
    "Brand", "Share of shelf %", "Availability %", "Facings per outlet",
    "Price index", "Promotion presence %", "Eye-level share %",
  ]);
  for (const b of report.competitive) {
    rows.push([b.name, b.share, b.availability, b.perOutlet, b.priceIndex, b.promo, b.visibility]);
  }

  section("Biggest risks", ["Finding", "Severity", "Outlets", "Concentrated in", "Impact"]);
  for (const risk of report.risks) {
    rows.push([
      risk.headline,
      risk.severity,
      risk.scope.outlets,
      risk.concentration ? governorateName(risk.concentration.governorateId) : "market-wide",
      risk.impact.label,
    ]);
  }

  section("Biggest opportunities", ["Finding", "Outlets", "Concentrated in", "Modelled value (IQD)"]);
  for (const item of report.opportunities) {
    rows.push([
      item.headline,
      item.scope.outlets,
      item.concentration ? governorateName(item.concentration.governorateId) : "market-wide",
      item.money ?? "",
    ]);
  }

  section("Recommended actions", ["Finding", "Category", "Outlets", "Next step"]);
  for (const item of report.recommended) {
    rows.push([item.headline, OUTCOME_LABEL[item.outcome], item.scope.outlets, item.cta.label]);
  }

  rows.push([]);
  rows.push(["Basis"]);
  rows.push([impactAssumption ?? "Impact stated in facing-days; no shelf price available."]);
  rows.push([
    `Movement is reported against a bootstrapped detection floor. Figures below the floor for their slice are shown as flat rather than given a direction.`,
  ]);

  const escape = (cell: string | number) => {
    const text = String(cell);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return rows.map((row) => row.map(escape).join(",")).join("\n");
}

export const reportFileName = (ctx: MarketContext, report: Report) =>
  `vemi-${ctx.contract.brand.toLowerCase()}-${report.month}-report`;

export const headline = (ctx: MarketContext, report: Report) =>
  `${ctx.clientBrand.name} scored ${report.score.value}/100 across ${report.coverage.audited.toLocaleString(LOCALE)} audited outlets, with ${formatIqd(report.exposed)} IQD of modelled value in the top five opportunities.`;
