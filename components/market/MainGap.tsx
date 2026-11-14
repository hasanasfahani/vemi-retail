/* The component holding a score down, as one label/value row.

   It used to be a sentence ("Shelf share 11.1% of the fixture · main
   gap") that wrapped "· main gap" onto a line of its own and, on the
   brand cards, repeated the shelf-share row directly above it. The
   full wording stays on hover and in the status chip's breakdown. */

import type { HealthComponent } from "@/lib/market/brandHealth";

export default function MainGap({
  part,
  showFigure = true,
}: {
  part: HealthComponent;
  /* Off when the card already shows this component's figure. */
  showFigure?: boolean;
}) {
  const figure = /^[\d.,]+%/.exec(part.display)?.[0];
  return (
    <p className="flex items-baseline justify-between gap-3 text-sm" title={`${part.label}: ${part.display}`}>
      <span className="shrink-0 text-text-muted">Main gap</span>
      <span className="min-w-0 text-right font-medium text-text">
        {part.label}
        {showFigure && figure && <span className="font-mono"> {figure}</span>}
      </span>
    </p>
  );
}
