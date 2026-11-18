"use client";

/* Development-only switch between the shipped data and the worst
   cases (lib/market/fixtures.ts). It is chrome for checking the
   portal, not part of the design under test, so it stays small and
   plain, fixed at the bottom centre.

   The payload is built when the data module loads, so a switch is a
   full reload, with the choice kept in the URL. */

import { DATA_MODES, DATA_PARAM, dataMode, type DataMode } from "@/lib/market";
import { clearRequests } from "@/lib/market/followUp";

const LABEL: Record<DataMode, string> = {
  demo: "Demo",
  worst: "Worst case",
  empty: "Empty",
  one: "One",
};

export default function DevDataBar() {
  if (process.env.NODE_ENV === "production") return null;

  const pick = (mode: DataMode) => {
    if (mode === dataMode) return;
    const url = new URL(window.location.href);
    url.searchParams.set(DATA_PARAM, mode);
    window.location.assign(url.toString());
  };

  return (
    <div
      role="group"
      aria-label="Development data"
      className="fixed bottom-4 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-1 rounded-full border border-line-strong bg-bg p-1 font-mono text-xs print:hidden"
    >
      <span className="px-2 text-text-muted">Data</span>
      {DATA_MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={mode === dataMode}
          onClick={() => pick(mode)}
          className={`whitespace-nowrap rounded-full px-2.5 py-1.5 ${
            mode === dataMode ? "border border-line bg-surface text-text" : "border border-transparent text-text-muted hover:text-text"
          }`}
        >
          {LABEL[mode]}
        </button>
      ))}
      {/* Back to the seeded follow-up queue. It used to be a link on the
          Follow-up Audits page, telling clients their requests lived in
          this browser (docs/PORTAL-UX-PLAN.md PD12). */}
      <span className="mx-1 h-4 w-px bg-line-strong" aria-hidden />
      <button
        type="button"
        onClick={() => {
          clearRequests();
          window.location.reload();
        }}
        className="whitespace-nowrap rounded-full border border-transparent px-2.5 py-1.5 text-text-muted hover:text-text"
      >
        Reset follow-ups
      </button>
    </div>
  );
}
