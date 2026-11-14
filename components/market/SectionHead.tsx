/* A section of a portal page: the brand's section title (32/40), one
   sentence on what it answers, and its controls at the end. Keeps every
   page's rhythm the same: PageHeader → sections → cards. */

import type { ReactNode } from "react";

export default function SectionHead({
  title,
  lead,
  actions,
  info,
  id,
}: {
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /* The section's "how is this measured" control, kept inline after the
     title. Passed among `actions` it wrapped below the lead on a phone
     and sat alone on its own line. */
  info?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        {/* The heading is inline so the control follows its last word
            when the title wraps, instead of floating at the far edge. */}
        <div>
          <h2 id={id} className="vm-h2 inline text-text">
            {title}
          </h2>
          {info && <span className="ml-2 inline-flex align-middle">{info}</span>}
        </div>
        {lead && <p className="mt-1 max-w-[72ch] text-base text-text-muted">{lead}</p>}
      </div>
      {/* ml-auto: when the row wraps on a narrow screen the controls
          stay at the end, under the lead, rather than jumping to the
          start. */}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
