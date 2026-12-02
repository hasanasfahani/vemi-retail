import type { ReactNode } from "react";

/* v2.0 section title (owner, 2 Dec 2026: "more readable and not
   crowded"). One eyebrow, then the title across the full width with its
   second part on its own line in the accent, so a long title reads as
   two short ones. An optional lead sits under it, narrower. */
export default function SectionHead({
  eyebrow,
  lead,
  accent,
  sub,
  center = false,
  onInk = false,
  as: Tag = "h2",
  id,
  className = "",
}: {
  eyebrow: string;
  lead: string;
  accent: string;
  sub?: ReactNode;
  center?: boolean;
  onInk?: boolean;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}) {
  return (
    <header className={`${center ? "mx-auto text-center" : ""} max-w-[1060px] ${className}`}>
      <span className={`vm-eyebrow ${onInk ? "!text-primary-on-ink" : ""}`}>{eyebrow}</span>
      <Tag id={id} className={`vm-h1 mt-5 ${onInk ? "!text-text" : ""}`}>
        {lead} <span className={`block ${onInk ? "text-primary-on-ink" : "vm-acc"}`}>{accent}</span>
      </Tag>
      {sub ? (
        <p className={`vm-body-lg mt-5 max-w-[640px] ${center ? "mx-auto" : ""}`}>{sub}</p>
      ) : null}
    </header>
  );
}
