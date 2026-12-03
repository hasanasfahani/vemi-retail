/* The one panel, now the brand card (v2.0): white, borderless, radius
   24, 24px padding, 22px title at 700, and an optional Violet 100 icon
   chip before the title. Every block of content on every page sits in one
   of these, so the portal has a single edge and a single rhythm.

   Given a `soWhat`, the card becomes the brand's ChartCard: the finding
   (one sentence, computed from the same data the chart draws) sits under
   the title at 18px, and the footnote moves into a "How to read this"
   disclosure beside the as-of line. Every chart in the portal is shown
   this way, so no chart ships without saying what it found.

   Header parts are optional and independently omitted. `padded={false}`
   lets a table or map draw its own edges.

   Two rules keep the header to what a reader needs first
   (docs/PORTAL-UX-PLAN.md C2, C6):
   - Only an exception is badged. "Measured" is how nearly every chart
     here is obtained, so it is said in "How to read this" instead; an
     estimated or stale figure still carries its badge by the title.
   - On a chart card the lead only describes the chart ("Share of
     measured facings, 100% stacked"), so it opens "How to read this"
     rather than sitting between the title and the finding. */

/* What "Measured" means, said once in the place a reader looks for it. */
const MEASURED_NOTE = "Measured: counted by an auditor on the visit, not estimated.";

import type { ReactNode } from "react";
import { cx } from "@/components/vemi/cx";
import Icon, { type IconName } from "@/components/vemi/Icon";
import { ConfidenceBadge, type Confidence } from "@/components/vemi/ConfidenceBadge";

export default function Card({
  title,
  lead,
  action,
  footnote,
  soWhat,
  asOf,
  base,
  confidence,
  table,
  padded = true,
  className = "",
  id,
  icon,
  legend,
  children,
}: {
  title?: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  /* Provenance, thresholds, "measured over N outlets" — the line that
     keeps a figure honest. Always rendered when given; with a soWhat it
     becomes "How to read this". */
  footnote?: ReactNode;
  /* The finding, one sentence: what the chart shows, not what it is. */
  soWhat?: ReactNode;
  asOf?: string;
  base?: string;
  confidence?: Confidence;
  /* The chart's numbers as a table (brand: a data table is always
     available for a chart). */
  table?: { columns: string[]; rows: (string | number)[][]; numeric?: boolean[] };
  padded?: boolean;
  className?: string;
  id?: string;
  /* The chip before the title (BRAND.md §6, "Icon chips"). */
  icon?: IconName;
  /* The chart's legend, set under it and centred (D15). */
  legend?: ReactNode;
  children?: ReactNode;
}) {
  const chart = Boolean(soWhat);
  const head = title || (!chart && lead) || action || soWhat;
  const basis = [asOf, base].filter(Boolean).join(" · ");
  const flagged = confidence && confidence !== "measured" ? confidence : undefined;
  const how = chart
    ? [lead, footnote, confidence === "measured" ? MEASURED_NOTE : null].filter(Boolean)
    : [];
  const pad = "px-5 sm:px-6";

  return (
    <section id={id} className={cx("min-w-0 rounded-[24px] bg-surface", className)}>
      {/* The header wraps rather than competes: a wide legend in the
          action slot drops to its own row instead of squeezing the title. */}
      {head && (
        <header className={cx("flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pt-5 sm:pt-6", pad)}>
          <div className="min-w-[200px] flex-1">
            {title && (
              <div className="flex flex-wrap items-center gap-3">
                {icon && (
                  <span aria-hidden className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-primary-tint text-text">
                    <Icon name={icon} size={16} className="h-[17px] w-[17px]" />
                  </span>
                )}
                <h2 className="text-[22px] font-bold leading-7 tracking-[-0.015em] text-text">{title}</h2>
                {flagged && <ConfidenceBadge level={flagged} size="sm" />}
              </div>
            )}
            {lead && !chart && <p className="mt-1 max-w-[72ch] text-sm text-text-muted">{lead}</p>}
            {soWhat && <p className="vm-chartcard__sowhat mt-3">{soWhat}</p>}
          </div>
          {action && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2 empty:hidden">{action}</div>}
        </header>
      )}
      <div className={padded ? cx(pad, "pb-5 sm:pb-6", head ? "pt-4" : "pt-5 sm:pt-6") : head ? "pt-4" : ""}>
        {children}
        {legend && <div className="mt-4">{legend}</div>}
      </div>

      {chart ? (
        (how.length > 0 || basis || table) && (
          <footer className={cx("flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-t border-line py-3", pad)}>
            <div className="flex min-w-0 flex-col gap-2">
              {how.length > 0 && (
                <details className="vm-chartcard__how">
                  <summary>How to read this</summary>
                  {how.map((part, i) => (
                    <p key={i}>{part}</p>
                  ))}
                </details>
              )}
              {table && (
                <details className="vm-chartcard__how">
                  <summary>View as table</summary>
                  <div className="mt-2 overflow-x-auto">
                    <table className="vm-table">
                      <thead>
                        <tr>
                          {table.columns.map((c, i) => (
                            <th key={c} className={table.numeric?.[i] ? "num" : undefined}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((v, i) => (
                              <td key={i} className={table.numeric?.[i] ? "num" : undefined}>{v}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </div>
            {basis && <span className="vm-chartcard__asof">{basis}</span>}
          </footer>
        )
      ) : (
        footnote && (
          <p className={cx("border-t border-line py-3 text-xs leading-[18px] text-text-muted", pad)}>{footnote}</p>
        )
      )}
    </section>
  );
}
