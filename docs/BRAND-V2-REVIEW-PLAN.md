# Brand v2.0: changes from the owner's review (website + demo portal)

Written 3 Dec 2026, from the verdicts on the two review pages and the owner's answers to four follow-up questions the same day. It continues `docs/BRAND-V2-PLAN.md` (D1–D10); the decisions here are numbered on from there.

- **Website review:** https://claude.ai/artifact/VTpfypWJDZSN6WN3dMhZXY
- **Demo portal review:** https://claude.ai/artifact/X4JKetTrZSmJbW9ydFy8yL
- **Target for the portal:** the "After" screens of the Brand24-style trial, https://claude.ai/artifact/GMXyf5mnQX2iKmXn48FWfU (files in `Vemi/ui-review/brand24-style/after/portal-dashboard-violet.jpg` and `portal-trends-violet.jpg`).
- **Status:** approved with changes on 3 Dec 2026, after the owner reviewed working prototypes (https://claude.ai/artifact/2qvnz5xXVikSYXL1oYjJdd). §6 records those verdicts and overrides §2–§3 where they differ. Being built on `brand-v2`.

---

## 1. What the owner said

### Website (9 sections)

| Section | Verdict | Note |
|---|---|---|
| Hero and product | Needs changes | Remove the line under the cities ("Field hubs across Iraq, 16 in all…"). Bring back the glows from the trial. |
| The visibility gap | Needs changes | Give the gap between 73% and 96% on "Reported vs actual" motion, so a visitor notices it and sees Vemi's value. |
| What we measure | Approve | Keep the chart motion when hovering over each measure. |
| From insight to action | Approve | |
| Intelligence you can trust | Approve | |
| Market intelligence | Approve | |
| Proof, not promises | Approve | |
| Pricing quotation | Needs changes | Make the link between the left side (the sliders) and the right side (the request) clear. The quote-scope numbers above "Request quote" are too small to feel connected to the counters on the left. |
| Closing band and footer | Needs changes | Bring back the glows from the trial. |
| Overall | | Bring back the glows from the trial. |

### Demo portal

No per-page verdicts. Overall: *the new design is way better, but it was even better in the trial's After screenshots, so make it exactly like the After in that artifact.*

### Answers to the follow-up questions (3 Dec)

1. The "Sample data" strip moves into the top bar.
2. Chart colours: look-alike shades that pass contrast, not the trial's exact values.
3. The gap motion plays when the card is seen, then rests; it replays on hover.
4. The sidebar's collapse button stays, but shows only on hover or keyboard focus.

---

## 2. Decisions

**D11 · Glows come back on the website (reverses D4).** As in the trial: three soft blurred glows (violet, blue, violet) under the hero's city strip, and two (violet, blue) under the closing band. Nowhere else, and never in the portals. BRAND.md §10 and the brand skill change from "No glows" to "Glows: hero foot and closing band only". The glow colours become tokens in `brand/tokens.css`.

**D12 · Status pills carry the word only (reverses the word-plus-glyph rule of PORTAL-NEUTRAL).** The trial's pills ("Average", "Needs attention", "High") have no icon. A status colour still never appears alone, because the word is always there, so the pills stay readable without colour. This applies to the portal and the website. The glyph stays where there is no word: map pins, heat cells, and the "!" flag.

**D13 · "Data through" replaces "As of".** The trial says "Data through 20 Sep 2026 · 742 outlets" under every tile, and "Measured · Data through 20 Sep 2026 · next update 27 Sep" in the top bar. The demo's figures run to day 21, so it reads "Data through 21 Sep 2026", and the next update is one weekly cycle on, "next update 28 Sep". Before the first audit day the pill stays hidden, as now.

**D14 · The "Sample data" strip moves into the top bar.** A small dashed "Sample data" pill sits beside the Measured pill. Its tooltip keeps today's sentence: "The figures are illustrative and are not measurements of your brand." "Request a quote" becomes a white pill in the top bar and opens the same form. On a phone, the pill and the button move into the menu drawer, so the top bar keeps its three items.

**D15 · Look-alike chart shades.** Legends move under the chart, centred, with names in their series colour, as in the trial. Text uses darker twins of the series colours that pass 4.5:1. The blue twin is one step darker than Data Blue, and the grey twin is Slate. "Others" lines and bars use the lightest grey that still holds 3:1 on white. These sit closer to the trial's Slate 300 than today's grey does. The contrast check gains the new text pairs.

**D16 · The gap motion plays when seen.** When the "Reported vs actual" card scrolls into view:
- The verified bar fills to 96%, then drains back to 73%.
- The 23 points it leaves behind are drawn as a striped "gap" segment that pulses twice and rests.
- "23 pts" counts up at the same time.
- Hovering the card replays it.
- With reduced motion, the striped gap is simply there, with no movement.

**D17 · Sidebar controls on hover.** The collapse chevron and the "Build a report" plus appear when the pointer is over the sidebar or one of them has keyboard focus. At rest, the sidebar looks like the trial's.

**D18 · Hover switches the measure again.** On the live site, hovering one of the eight measures in "What we measure" switched the preview and replayed its chart motion. The v2 rebuild switches only on click. Hover comes back, and click and keyboard still work.

**D19 · Words stay the demo's.** "Exactly like the trial" applies to the design, not the copy. Where the trial's sample words differ (for example "the widest gap in this month's audit" against the demo's "this cycle"), the demo keeps its own figures and sentences, except the "Data through" wording in D13.

---

## 3. The changes, in build order

One commit per slice, each checked before the next. S = a short slice, M = a longer one.

### Website (branch `brand-v2`)

**W1 · Glows and the hero line · S**
- Add `--vm-glow-1` (violet) and `--vm-glow-2` (blue) to `brand/tokens.css`.
- Hero: remove the "Field hubs across Iraq…" caption (keep the screen-reader list of hubs); add the three glows between the city strip and the product panel, placed as in the trial.
- Closing band: the two glows under the buttons.
- `brand:check`: allow the blur glow in these two places only, with a comment.
- **Done when:** the hero and closing band match the trial's glows at 1440 and look calm at 375.

**W2 · The gap, in motion · M**
- `GapWidget`: the verified bar fills to 96%, then drains to 73%; the 73–96 span is a striped segment in the Critical tint with a thin Critical edge. It pulses twice, and the "23 pts" figure counts up.
- Starts when the card is in view, replays on hover, is still under reduced motion.
- **Done when:** the motion plays once on scroll, replays on hover, and the static state reads correctly with motion off.

**W3 · Hover switches the measure · S**
- `CapabilityExplorer`: pointer hover selects a measure, as on the live site, and the preview's chart motion replays.
- Click, arrow keys and the tab order are unchanged.
- **Done when:** hovering down the list plays each chart, and keyboard use is unchanged.

**W4 · The quote, visibly connected · M**
- `RequestSection` and `QuoteForm`: "Quote scope" becomes a strip of three large figures (POS per month, Categories, Cities), in the same order and words as the three slider cards on the left, set at the size of the slider values or larger.
- When a slider moves, its figure on the right updates with a short count and a brief Violet 100 flash, and the slider's own value pill flashes with it, so the eye links the two.
- A short line ties them together: "Your quote covers what you set on the left".
- On a phone, where the two sides stack, the strip sits directly above "Request quote".
- **Done when:** moving any slider visibly changes its figure on the right, and the figures can be read at a glance.

**W5 · The guide and the skill · S**
- BRAND.md §10 (glows, D11) and §6 (status pills, D12), the `vemi-brand` skill and `CLAUDE.md` follow D11 and D12.
- The plan's D4 is marked as reversed, pointing here.

### Demo portal (branch `brand-v2`)

**P1 · Top bar and sidebar · M**
- Remove the Haze sample-data strip (`DemoBanner`).
- Add the dashed "Sample data" pill, with its tooltip, and a white "Request a quote" pill to the top bar (D14); on a phone they move into the menu drawer.
- The Measured pill reads "Measured · Data through 21 Sep 2026 · next update 28 Sep" (D13).
- Sidebar: the collapse chevron and the report plus show on hover or focus (D17); the group labels and the logo are sized as in the trial.

**P2 · Pills and wording · M**
- Status pills, finding priority pills and band chips lose their glyph (D12), in `BandChip`, `StatusChip`, the `InsightCard` priority pill and the website's chips.
- "As of" becomes "Data through" in `lib/market/core/asOf.ts`, with its tests (D13). Every tile and chart footer follows from that one function.

**P3 · Dashboard to the trial · M**
- The page title runs wider (two lines at desktop, as in the trial).
- KPI tiles: the sparkline fills the space beside the value, at the trial's height, with the target dashed across it; footers read "Data through".
- Coverage card: the ring at the trial's size; the info control stays.
- Findings cards: word-only priority pills.
- Spacing between sections as in the trial.

**P4 · Charts to the trial · M**
- Legends move under the chart, centred, with names in their series colour (D15) and the darker text twins.
- New tokens: a blue text twin and the "Others" grey at 3:1, with their contrast pairs.
- The "!" flag sits at the top of the plot with a dotted line down to its point, as in the trial.
- The tooltip matches the trial's card.

**P5 · Historical Trends to the trial · M**
- The two execution-score tiles gain their sparklines with the target dashed.
- "Repeated outlets" gains the three-part bar (improved green, declined red, unchanged grey), with counts under it, in place of the sentence.
- The chart legend moves under the chart.

**P6 · Every other page · M**
- Performance, Competition, Insights, POS Explorer, Follow-up audits, Watchlist, Monthly report, Custom reports, Audit Setup, Users and the edge states take the same tile, pill, legend and wording changes.
- Then the four-width check (1440, 1280, 768, 375), drawers and empty data included.

### Review

**R1 · Review pages · S**
- Re-capture the website and the demo portal.
- Publish a new version of each review page, with this round's after shots beside the trial's After screens for the dashboard and Trends.
- Stop for the owner's review (D10).

---

## 4. Checks for every slice

- `tsc`, `eslint`, `vitest`, `market:check`, `next build`, `brand:check` (contrast pairs included).
- Screenshots at 1440, 1280, 768 and 375 with no sideways scroll and no console errors.
- Reduced motion checked for W2, W3 and W4.
- Commit locally. Never push: a push of `main` now goes live by itself, since the rollback ended on 2 Dec.

## 5. Not in this round

- The platform's retail portal and the research portal (Phases 5 and 6 of `BRAND-V2-PLAN`). They take this round's look once it is approved, so they are built once, to the final design.
- `/kit`, the link-preview images and the app icon.
- Going live: the website and the demo portal go live together, on the owner's word.

---

## 6. Preview verdicts (3 Dec 2026) — these override §2 and §3

The owner reviewed the nine prototypes, then answered four follow-up questions.

| Prototype | Verdict | What changes in the plan |
|---|---|---|
| Glows and the hero line | Approve | "The footer should be there as well": the dark site footer with contact details stays under the closing band (it already does). |
| The 23-point gap | Changes | **D16 revised:** the blue bar fills only to 73%; then the red striped segment fills the gap from 73% to 96%; the stripes then drift slowly and continuously (a loop) while the card is on screen. "23 pts" counts up as the red fills. Still for reduced motion. |
| Hover switches the measure | Changes | "Diversify the charts": the build already draws a different form for each measure (sparkline and split bar, ranked bars, price table, ring, planogram scenes, promotion feed, assortment grid, competitor table). The preview showed bars for all eight; the build keeps the eight forms, and Competitor tracking becomes a labelled dot plot (shelf share against availability) instead of a third table. |
| The quote follows the sliders | Changes | All contact fields stay. The heading is "Quote scope" (not "Your quote covers what you set on the left"). The three scope cards get a stronger design. Sliders lose their stroke and outline (custom track and thumb; the focus ring shows for keyboard only). |
| Top bar and sidebar | Changes | **D14 and D17 dropped:** "keep it as it's now". The sample-data strip stays above the top bar and the collapse button stays visible. **D13 narrowed:** the Measured pill reads "Measured · Data through 21 Sep 2026", with no "next update". |
| Word-only status pills | Approve | D12 as written. |
| KPI tiles | Changes | "Remove the stroke from the bars": the darker edge drawn round yellow bars and gauges goes, everywhere. The yellow fill is 1.9:1 on white on its own; the figure, the target text and the band word carry the reading. |
| Charts | Approve | D15 as written. |
| Historical Trends tiles | Approve | P5 as written. |

**Build order now:** W1, W2, W3, W4 (website), then P2 (pills, "Data through", the Measured pill, no bar strokes), P3, P4, P5, P6 (portal; P1 is reduced to the pill wording inside P2), then W5 (guide and skill), then R1 (review pages).

---

## 7. Build log

- **3 Dec 2026, on `brand-v2`** (owner: "Verdicts are in", then the four answers in §6):
  - W1 `556e700`: glow tokens; three glows at the hero foot, two under the closing band; no line under the cities.
  - W2 `7d1b161`: gap card: blue to 73%, red striped segment fills to 96% as "23" counts up, stripes drift in a loop; still under reduced motion.
  - W3 `ff90872`: hover switches the measure again; Competitor tracking is a dot plot.
  - W4 `0749f99`: "Quote scope" as three cards (icon chip, large figure, unit, fill bar) that flash with their slider; stroke-free sliders; all contact fields kept.
  - P2 `c3761bf`: word-only status pills; "Data through 21 Sep 2026" from `asOf()` (top bar pill included, top bar otherwise as before); no stroke on bars, gauges and the score ring.
  - P3 `7de1705`: KPI sparklines fill the tile at the trial's height, Critical tiles draw theirs in Critical red; page titles to 1040px; larger coverage ring.
  - P4 `3e239ff`: legends under charts, names in series colour with text twins (`--vm-chart-1-text` #396CE9, Slate for Others); portal Others grey #9190A4; flag at the top of the plot; 63 contrast pairs.
  - P5 `280a777`: Trends tiles with trend lines (large figures), the improved/declined/unchanged bar, "Target 85" in the legend.
  - P6 `f06c8aa`: follow-up stage pills word only; Setup sliders stroke-free. Every portal page at 1440, 1280, 768 and 375: no horizontal overflow, no console errors. tsc, eslint (3 old warnings), 306 tests, market:check, next build, brand:check pass.
  - W5: BRAND.md (and the brand-kit copy and tokens), the brand skill and CLAUDE.md follow D11, D12, D13 and D15; BRAND-V2-PLAN D4 marked reversed.
  - A note for later sessions: the dev server once served a stale stylesheet from `.next/dev` after edits to `app/globals.css`; clearing `.next/dev` and restarting fixed it. The production build was never affected.
- **Round two verdicts (3 Dec 2026):** 16 of 17 sections approved (the Executive Dashboard got no verdict). "What we measure" needed one fix: the review shot showed the hover tint on Visibility while Competitor tracking was selected. Cause: the page scrolled under a resting pointer, which the browser reports as the pointer entering a new item, and the outgoing highlight was still fading. Fix: hover selects only on real mouse movement (a report at the same screen position is ignored), there is no separate hover tint (only the selected item is ever highlighted), and the highlight change is 100ms. Checked: hover selects, scrolling with the pointer resting keeps the selection, a real move selects the item under it.

