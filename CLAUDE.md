@AGENTS.md

## Brand & UI (Vemi)

This repo builds Vemi, a market intelligence platform. All UI follows the Vemi brand v2.0 (`Vemi Branding/BRAND.md`, 2 Dec 2026): Inter, Mist ground, Haze panels, borderless cards, pills, data blue first series. The website is on v2.0; the demo portal moves in Phase 5 of `docs/BRAND-V2-PLAN.md`.

- Before writing or changing any UI, read `.claude/skills/vemi-brand/SKILL.md`; `docs/BRAND-V2-PLAN.md` records the approved decisions (D1–D10) and the build log. `docs/BRAND-REFRESH-PLAN.md` (v1.0) is superseded where they disagree.
- No real brand names anywhere a prospect can see (site, demo portal, `/kit`, data): use Sample Beverages, Brand A–D, Competitor X/Y, Chain A–E. `brand:check` fails on them.
- Colors, fonts, radii and shadows come ONLY from `brand/` (`var(--vm-*)` or brand Tailwind classes). Never write hex/rgb values or Tailwind palette classes (`bg-blue-500`) elsewhere; the default palette is switched off.
- Build screens from `components/vemi/` first (live sheet at `/kit`).
- Every chart goes in a ChartCard with a real `soWhat`. Every metric shows `asOf` and its base; deltas name the window ("vs Aug 2026", from `lib/market/asOf.ts`).
- One `<AlertChip>` per view. Health uses the universal status colours (green / yellow / orange / red) on the website and in the portal, on chips and marks only, never on chart series; the band word always travels with the colour (the pill carries the word only, no glyph). Website glows: hero foot and closing band only. Wording: "Data through 21 Sep 2026".
- Run `npm run brand:check` before finishing any UI task; it must pass with 0 errors. `/brand-check` runs the full audit.
