/* A section of a portal page: the section title (v2.0 app scale, 26 at
   700) after a 34px Violet 100 icon chip, one sentence on what it
   answers, and its controls at the end. Keeps every page's rhythm the
   same: PageHeader → sections → cards. */

import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/vemi/Icon";

export default function SectionHead({
  title,
  lead,
  actions,
  info,
  id,
  icon,
}: {
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /* The section's "how is this measured" control, kept inline after the
     title. Passed among `actions` it wrapped below the lead on a phone
     and sat alone on its own line. */
  info?: ReactNode;
  id?: string;
  /* The chip before the title (BRAND.md §6, "Icon chips"). */
  icon?: IconName;
}) {
  return (
    <div className="mb-[18px] flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        {/* The heading is inline so the control follows its last word
            when the title wraps, instead of floating at the far edge. */}
        <div className="flex items-start gap-3">
          {icon && (
            <span aria-hidden className="mt-[-1px] grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-primary-tint text-text">
              <Icon name={icon} size={16} className="h-[17px] w-[17px]" />
            </span>
          )}
          <div className="min-w-0">
            <h2 id={id} className="inline text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-text max-sm:text-[22px]">
              {title}
            </h2>
            {info && <span className="ml-2 inline-flex align-middle">{info}</span>}
          </div>
        </div>
        {lead && <p className="mt-1.5 max-w-[72ch] text-[15px] text-text-muted">{lead}</p>}
      </div>
      {/* ml-auto: when the row wraps on a narrow screen the controls
          stay at the end, under the lead, rather than jumping to the
          start. */}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
