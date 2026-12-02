"use client";

/* PAGE 10 · Audit Setup — what is being monitored, and what "good"
   means.

   The KPI targets here are live: change one and every band, badge and
   headline in the portal moves with it. The rules engine does NOT
   move, and the page says so — a target is a contractual goal, while a
   threshold is calibrated to what this market actually varies by, and
   letting a target silence a finding would mean a problem could be
   made to disappear by shifting a goalpost. */

import { LOCALE } from "@/lib/format";
import { PageHeader } from "@/components/vemi/PageHeader";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import { useState } from "react";
import PageShell from "@/components/market/PageShell";
import { Card, DataTable, StatCard, pushToast, type Column } from "@/components/market/ui";
import Bar from "@/components/market/ui/Bar";
import { useTargets } from "@/components/market/useTargets";
import { brandSwatch } from "@/components/market/charts";
import {
  DEFAULT_TARGETS, TARGET_META, resetTargets, setTarget, type Targets,
} from "@/lib/market/settings";
import {
  auditors, brands, channels, governorates, clientBrand, contract, monthLabel,
  requiredSkus, skus,
} from "@/lib/market";
import type { MarketView } from "@/lib/market/filters";
import type { Sku } from "@/lib/market/types";

export default function SetupView() {
  return <PageShell>{(view) => <Setup view={view} />}</PageShell>;
}

function Setup({ view }: { view: MarketView }) {
  const targets = useTargets();
  const [dirty, setDirty] = useState(false);

  const change = (id: keyof Targets, value: number) => {
    setTarget(id, value);
    setDirty(true);
  };

  const skuColumns: Column<Sku>[] = [
    {
      id: "name",
      header: "SKU",
      sortValue: (s) => s.name,
      render: (s) => (
        <span className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
            style={brandSwatch(s.brandId)}
            aria-hidden
          />
          <span className="font-medium text-text">{s.name}</span>
        </span>
      ),
    },
    {
      id: "brand",
      header: "Brand",
      sortValue: (s) => s.brandId,
      render: (s) => brands.find((b) => b.id === s.brandId)?.name ?? s.brandId,
    },
    { id: "pack", header: "Pack", sortValue: (s) => s.pack, render: (s) => s.pack.replace("-", " ") },
    {
      id: "rrp",
      header: `RRP (${contract.currency})`,
      align: "right",
      sortValue: (s) => s.rrp,
      render: (s) => s.rrp.toLocaleString(LOCALE),
    },
    {
      id: "monitored",
      header: "Monitored",
      render: () => (
        <span className="rounded-full bg-primary-tint px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-[0.08em] text-text">
          Active
        </span>
      ),
    },
  ];

  const changedCount = TARGET_META.filter((m) => targets[m.id] !== DEFAULT_TARGETS[m.id]).length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${contract.country} · ${contract.category} · Audit setup`}
        /* A settings page takes a plain title and one line of purpose;
           the sentence headline is for the analysis pages
           (docs/PORTAL-UX-PLAN.md W7). A moved target is still said, in
           the purpose line. */
        title="Audit Setup"
        description={`What every audit cycle covers, and the targets each page of the portal is judged against.${
          changedCount > 0
            ? ` ${changedCount} KPI ${changedCount === 1 ? "target differs" : "targets differ"} from the contracted values.`
            : ""
        }`}
      />
      {/* ---------- subscription ---------- */}
      <Card
        title={`${monthLabel(contract.currentMonth)} audit`}
        lead={`${contract.client} — ${contract.brand} ${contract.country}`}
      >
        <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { k: "Category", v: contract.category },
            { k: "Market", v: contract.country },
            { k: "Contracted", v: `${contract.contractedPos.toLocaleString(LOCALE)} outlets` },
            { k: "Frequency", v: "Monthly audit" },
            { k: "Core panel", v: `${contract.corePanel.toLocaleString(LOCALE)} outlets` },
            { k: "Currency", v: contract.currency },
          ].map((item) => (
            <div key={item.k}>
              <dt className="vm-label">{item.k}</dt>
              <dd className="mt-1 text-base font-semibold text-text">{item.v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* ---------- KPI targets ---------- */}
      <Card
        title="KPI targets"
        lead="What this client has agreed to be measured against."
        action={
          dirty ? (
            <button
              type="button"
              onClick={() => {
                resetTargets();
                setDirty(false);
                pushToast("Targets restored to the contracted values.");
              }}
              className="vm-btn vm-btn--secondary vm-btn--sm"
            >
              Restore contracted targets
            </button>
          ) : undefined
        }
        footnote="Changing a target rebands every figure in the portal — tiles, badges, headlines and the monthly report. It does NOT change what the insight engine flags: those thresholds are calibrated to the spread this market actually shows, and a problem should not be able to disappear because a goal moved."
      >
        <ul className="flex flex-col">
          {TARGET_META.map((meta) => {
            const value = targets[meta.id];
            const changed = value !== DEFAULT_TARGETS[meta.id];
            return (
              <li key={meta.id} className="border-b border-line py-4 last:border-0">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-[210px] flex-1">
                    <p className="text-base font-semibold text-text">{meta.label}</p>
                    <p className="text-sm text-text-muted">{meta.hint}</p>
                  </div>

                  <input
                    type="range"
                    min={40}
                    max={100}
                    step={1}
                    value={value}
                    onChange={(e) => change(meta.id, Number(e.target.value))}
                    aria-label={`${meta.label} target`}
                    className="h-11 w-[200px] cursor-pointer accent-[color:var(--vm-primary)]"
                  />

                  <label className="flex items-center gap-1.5">
                    <span className="sr-only">{meta.label} target value</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={value}
                      onChange={(e) => change(meta.id, Number(e.target.value))}
                      className="vm-input !w-[84px] text-right font-mono !text-base"
                    />
                    <span className="font-mono text-sm text-text-muted">
                      {meta.id === "score" ? "/100" : "%"}
                    </span>
                  </label>

                  {changed && (
                    <ConfidenceBadge level="stale" size="sm">{`Was ${DEFAULT_TARGETS[meta.id]}`}</ConfidenceBadge>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {/* ---------- monitored brands ---------- */}
      <section>
        <h2 className="vm-h2 mb-4 text-text">
          Monitored brands
        </h2>
        {/* Three columns at most: at six, every brand and owner name was cut
            ("Competit…", "Baghdad Sof…") (docs/PORTAL-UX-PLAN.md C7). */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => {
            const own = skus.filter((s) => s.brandId === brand.id);
            const row = view.byBrand.find((b) => b.brandId === brand.id);
            return (
              <div
                key={brand.id}
                className={`flex min-w-0 flex-col rounded-lg border bg-surface p-6 ${
                  brand.id === clientBrand.id ? "border-chart-1" : "border-line"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                    style={brandSwatch(brand.id)}
                    aria-hidden
                  />
                  <p className="min-w-0 text-lg font-semibold text-text">
                    {brand.name}
                  </p>
                </div>
                <p className="mt-0.5 text-sm text-text-muted">{brand.owner}</p>
                <p className="mono mt-2 text-xs text-text-muted">
                  {own.length} SKU{own.length === 1 ? "" : "s"} monitored
                </p>
                {row && (
                  <p className="mono mt-0.5 text-xs text-text-muted">
                    {row.share}% of shelf this cycle
                  </p>
                )}
                {brand.id === clientBrand.id && (
                  <span className="mt-3">
                    <span className="rounded-full bg-primary-tint px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-[0.08em] text-text">
                      Your brand
                    </span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- monitored SKUs ---------- */}
      <Card
        title="Monitored SKUs"
        lead={`${skus.length} lines checked at every audited outlet.`}
        padded={false}
        footnote="Every SKU is checked at every audited outlet, so an absent line is an observation rather than a missing record — which is what lets the portal tell a distribution gap from a stockout."
      >
        <DataTable
          rows={skus}
          columns={skuColumns}
          rowKey={(s) => s.id}
          searchable
          searchText={(s) => `${s.name} ${s.pack}`}
          searchPlaceholder="Search SKUs…"
          defaultSort={{ id: "brand", dir: "asc" }}
          exportName="monitored-skus"
          pageSize={12}
          dense
        />
      </Card>

      {/* ---------- coverage scope ---------- */}
      <section>
        <h2 className="vm-h2 mb-4 text-text">
          Coverage scope
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Governorates" value={governorates.length} footnote={governorates.map((c) => c.name).join(", ")} />
          <StatCard label="Channels" value={channels.length} footnote={channels.map((c) => c.name).join(", ")} />
          <StatCard label="Contracted outlets" value={contract.contractedPos} footnote="Per monthly cycle" />
          <StatCard
            label="Audited so far"
            value={view.posCount}
            target={100}
            band={view.coveragePct >= 70 ? "strong" : "attention"}
            footnote={`${view.coveragePct}% of the contract, ${contract.daysRemaining} days left`}
          />
        </div>

        <Card className="mt-6" title="Where the outlets sit" lead="Contracted universe by governorate, and how much of it this cycle has reached.">
          <ul className="flex flex-col">
            {governorates.map((city) => {
              const audited = view.outlets.filter((o) => o.governorateId === city.id).length;
              const pct = city.pos ? Math.round((audited / city.pos) * 1000) / 10 : 0;
              return (
                <li key={city.id} className="border-b border-line py-2.5 last:border-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-text">
                      {city.name}
                      {city.capital !== city.name && (
                        <span className="ml-1.5 text-xs text-text-muted">{city.capital}</span>
                      )}
                    </span>
                    <span className="mono text-xs text-text">
                      {audited.toLocaleString(LOCALE)} / {city.pos.toLocaleString(LOCALE)}
                      <span className="ml-1.5 text-text-muted">{pct}%</span>
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={pct} max={100} par={contract.coveragePct} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      {/* ---------- required range ---------- */}
      <Card
        title="Expected range by channel"
        lead="How many client SKUs each format is expected to carry — the bar assortment compliance is measured against."
      >
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {channels.map((channel) => (
            <li key={channel.id} className="rounded-md border border-line px-3 py-2.5">
              <p className="text-xs font-semibold text-text">{channel.name}</p>
              <p className="mono mt-0.5 text-base font-semibold text-text">
                {requiredSkus[channel.id] ?? "—"}
                <span className="ml-1 text-xs font-normal text-text-muted">SKUs expected</span>
              </p>
            </li>
          ))}
        </ul>
      </Card>

      {/* ---------- field team ---------- */}
      <Card
        title="Field team"
        lead="The auditors covering this contract, and the governorates on each route."
      >
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {auditors.map((auditor) => (
            <li key={auditor.id} className="rounded-md border border-line px-3 py-2.5">
              <p className="text-sm font-semibold text-text">{auditor.name}</p>
              <p className="mt-0.5 text-xs text-text-muted">
                {auditor.governorates.map((c) => governorates.find((x) => x.id === c)?.name ?? c).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
