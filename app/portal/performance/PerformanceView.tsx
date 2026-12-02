"use client";

/* PAGE 2 · Performance — five tabs, one page.

   The tab lives in the URL, so the Executive Dashboard's KPI tiles can
   link straight to the tab that explains them, and a link someone
   pastes into a message opens on the same view they were looking at.

   Every tab reads the same filtered view. The five are different
   questions about one month of fieldwork, not five datasets. */

import { LOCALE } from "@/lib/format";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PageShell from "@/components/market/PageShell";
import Tabs from "@/components/market/ui/Tabs";
import AvailabilityTab from "./tabs/AvailabilityTab";
import ShelfTab from "./tabs/ShelfTab";
import PricingTab from "./tabs/PricingTab";
import AssortmentTab from "./tabs/AssortmentTab";
import PosmTab from "./tabs/PosmTab";
import LockedOverlay from "@/components/portal/LockedOverlay";
import type { MarketView } from "@/lib/market/filters";
import { PageHeader } from "@/components/vemi/PageHeader";
import { useTargets } from "@/components/market/useTargets";
import { clientBrand, contract, governorateName } from "@/lib/market";
import { monthShort } from "@/lib/market/asOf";

const TABS = [
  { id: "availability", label: "Availability" },
  { id: "shelf", label: "Shelf & visibility" },
  { id: "pricing", label: "Pricing" },
  { id: "assortment", label: "Assortment" },
  { id: "posm", label: "POSM" },
];

export default function PerformanceView() {
  return <PageShell>{(view) => <Performance view={view} />}</PageShell>;
}

function Performance({ view }: { view: MarketView }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const active = TABS.some((t) => t.id === params.get("tab"))
    ? (params.get("tab") as string)
    : "availability";

  /* `replace`, not `push`: flipping between tabs is looking at one
     page from five angles, and it should not take five presses of the
     back button to leave. The global filters ride along untouched. */
  const setTab = useCallback(
    (id: string) => {
      const next = new URLSearchParams(params.toString());
      if (id === "availability") next.delete("tab");
      else next.set("tab", id);
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  /* The page's title is the active tab's finding, stated against its
     target (brand copy: lead with the decision). */
  const targets = useTargets();
  const scopeName =
    view.filters.governorates.length === 1 ? governorateName(view.filters.governorates[0]) : contract.country;
  const measure = {
    availability: { label: "Availability", value: view.kpi.availability, target: targets.availability },
    shelf: { label: "Shelf share", value: view.client?.share ?? 0, target: targets.shelfShare },
    pricing: { label: "Price compliance", value: view.kpi.price, target: targets.price },
    assortment: { label: "Assortment", value: view.kpi.assortment, target: targets.assortment },
    posm: { label: "POSM compliance", value: view.kpi.posm, target: targets.posm },
  }[active as "availability" | "shelf" | "pricing" | "assortment" | "posm"];
  const gap = Math.round((measure.target - measure.value) * 10) / 10;
  /* Lower-case the measure mid-sentence, but never an acronym: it was
     printing "Brand A posm compliance". */
  const named = measure.label.replace(/^[A-Z][a-z]/, (w) => w.toLowerCase());
  const title =
    gap > 0
      ? `${clientBrand.name} ${named} is ${measure.value}%, ${gap} pts short of the ${measure.target}% target.`
      : `${clientBrand.name} ${named} is ${measure.value}%, ${Math.abs(gap)} pts above the ${measure.target}% target.`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${scopeName} · ${contract.category} · ${monthShort(view.month)}`}
        title={title}
        description={`How ${clientBrand.name} executes on the shelf across ${view.posCount.toLocaleString(LOCALE)} audited outlets, one measure per tab.`}
      />
      <Tabs tabs={TABS} active={active} onChange={setTab} label="Performance measures" />
      {/* Availability and Shelf & visibility are the open modules; the
          rest sit behind the full-demo request. The tab strip still
          shows them, so a visitor can see what the platform covers. */}
      {active === "availability" && <AvailabilityTab view={view} />}
      {active === "shelf" && <ShelfTab view={view} />}
      {active === "pricing" && (
        <LockedOverlay title="Pricing" standalone={false}>
          <PricingTab view={view} />
        </LockedOverlay>
      )}
      {active === "assortment" && (
        <LockedOverlay title="Assortment" standalone={false}>
          <AssortmentTab view={view} />
        </LockedOverlay>
      )}
      {active === "posm" && (
        <LockedOverlay title="POSM" standalone={false}>
          <PosmTab view={view} />
        </LockedOverlay>
      )}
    </div>
  );
}
