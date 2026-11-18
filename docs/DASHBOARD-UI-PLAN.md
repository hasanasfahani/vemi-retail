# Executive Dashboard — UI enhancement plan

Status: **D1–D8 approved as recommended (14 Nov 2026). Phases 0–4 built, and D9 resolved (§9). The plan is complete; open items are listed at the end of §9.**

Scope: the client portal's Executive Dashboard (`/portal`, `app/portal/ExecutiveView.tsx`)
and the shared pieces it renders (`components/market/*`, `components/vemi/*`). Fixes to
shared pieces will also reach the other portal pages, and that is intended.

Three reviews fed this plan:

- **Design engineering** (`emil-design-eng`): motion, feedback and the small details.
- **Worst-case data** (`break-ui`): what happens with real but unkind data.
- **Library choice** (`pick-ui-library`): where a hand-built piece should become a library.

**How it was checked.** The dashboard ran on the local dev server and was viewed at
1440, 1280 and 375 px wide, plus a right-to-left (RTL) probe.

- **Empty and one-outlet views:** opened through real filter combinations.
  - `?governorate=najaf&retailer=Miral` has 0 outlets.
  - `?governorate=najaf&channel=hypermarket&retailer=Al%20Rasheed` has 1 outlet.
- **Long values:** swapped into the rendered page to test layout only. No data files changed.
- **Not checked:**
  - a real phone (touch behaviour);
  - a browser set to Arabic;
  - 200% zoom at desktop width;
  - dark mode (the portal is light-only today).

The plan follows the house rules:

- [[vemi-mvp-scope-rule]]: the simple version first, with what is deferred listed in §7.
- `brand/` tokens only.
- One AlertChip per view.
- Status colours on chips and marks only.
- `npm run brand:check` must pass at the end of every phase.

---

## 1. Trust findings (fix first)

These matter more than polish, because they make the page say something untrue.

| # | What the page does | Evidence | Fix |
| --- | --- | --- | --- |
| T1 | **The same governorate gets two different execution scores, and two different rankings.** The cards say Erbil 85 (4th) and Karbala 82. The Market comparison says Erbil 83.3 (1st, "leads") and Karbala 80.3. | Seen at 1440 px. The cards use `governorateHealth()`, a composite that scores shelf against par. The bars use the mean of per-outlet `score` (`ExecutiveView.tsx:316-340`). The file header promises the sections "cannot disagree". | Use one definition (D1). The comparison bars plot the card composite when the metric is `score`. |
| T2 | **An empty filter result reads as a crisis.** Najaf × Miral gives the headline "Availability is 95 pts short of target in Najaf", six KPI tiles at 0% "Critical", coverage "On track" at 0 / 0, "Portfolio 0 / 100", and empty sections with no message. | Screenshot taken. Code: `ExecutiveView.tsx:362-379`. `view.client?.share ?? 0` turns "no reading" into 0. | Add a `view.posCount === 0` branch: one `EmptyState` ("No audited outlets match these filters" plus Reset filters), with no headline, no AlertChip and no tiles. |
| T3 | **KPI deltas and sparklines ignore the filters.** The tile value is filtered, but `move()` and `series` read the national `trends.market`. Najaf × Miral showed "0% · ▼ −2.7pt vs Aug 2026". A Baghdad filter shows Iraq's movement next to Baghdad's level. | `ExecutiveView.tsx:270-281, 347-354` | Compute month-on-month from `priorView`, which is already loaded for the health cards (D3). Hide the sparkline when filtered, or label it "Iraq". |
| T4 | **The map labels Israeli cities in Hebrew** ("ירושלים", "תל אביב-יפו") at the default zoom, in a portal for an Iraqi bottler. Standard OSM tiles print local-language names. `tile.openstreetmap.org` is also not meant for production traffic. | Screenshot taken. `MarketMap.tsx:95` | Use a label-free or English-label light basemap (D7), and frame the default view on Iraq. |
| T5 | **Points are shown as percent.** The tiles say "7.4% to target" while the headline says "17.2 pts short". The gap between two rates is points. | `KpiCard.tsx:141` | Change to "7.4 pts to target" / "2.1 pts above target". |

---

## 2. Worst-case data (break-ui)

Severity:

- **Broken:** wrong or unreadable.
- **Ugly:** readable but visibly wrong.
- **Fragile:** fine today, but one realistic step from breaking.

| # | Severity | Field | Worst-case value | What happens | Fix (location) |
| --- | --- | --- | --- | --- | --- |
| B1 | Broken | whole view | 0 outlets | See T2 | `ExecutiveView.tsx:410` empty branch; `KpiCard` takes `value: number \| null` and shows "—" with "No reading" |
| B2 | Broken | KPI delta | filtered scope | See T3 | `ExecutiveView.tsx:347` |
| B3 | Ugly | counts | 1 | Seen on screen: "1 audited outlets", "As of … · 1 outlets". In code: "Critical · 1 outlets", "1 days left", "All 1 findings", "1 of 1 outlets are critical", "1 outlets with zero POSM". | Use the existing `plural()` (`lib/market/insights.ts:321`) everywhere. 4 sites in `ExecutiveView.tsx`, `CoverageStrip.tsx:52`, and 21 templates in `insights.ts` (e.g. `:995`). |
| B4 | Ugly | brand name | "Pepsi Black Zero Sugar" | Cut to "Pepsi Black Z…" at 1280, with no way to read the full name | `BrandHealthCard.tsx:52`: wrap to 2 lines (`line-clamp-2 break-words`), not `truncate` (D5) |
| B5 | Ugly | insight impact | "1,284,560 contested facing-days" | 28 px text wraps to 3 lines and breaks at "facing-", so cards in a row step out of line | `InsightCard.tsx:106`: number on its own line at 28 px `tnum`, unit below at 14 px muted |
| B6 | Ugly | insight kicker | "HIGH · RESPOND TO COMPETITION" + "292 outlets" | Wraps onto 2 lines on every card at 1280 and 1440, with **today's data** | `InsightCard.tsx:70-88`: move the outlet count to the badge row and keep the kicker to one line |
| B7 | Ugly | bar values | 83.0 | "Basra 83" next to "Nineveh 83.2", because `toLocaleString()` drops the ".0" | `RankedBars.tsx:54`: fixed one decimal through a shared formatter |
| B8 | Fragile | every number | browser set to Arabic | `toLocaleString()` with no locale gives "٨٣٫٣" for some figures while raw `{value}` figures stay "87.6". Digit systems get mixed, and the server-rendered HTML will not match the client. Tested `(83.3).toLocaleString('ar-IQ')` but not a full Arabic browser. | One `lib/format.ts` (`Intl.NumberFormat` with an explicit locale, D6); replace bare `toLocaleString()` calls |
| B9 | Fragile | sample size | 1 outlet | A 1-outlet view still shows confident headlines and bands. Insight cards say "Limited sample"; KPI tiles never do. | Add a limited-sample badge on tiles below a threshold (D4) |
| B10 | Fragile | map on a phone | one-finger drag | Leaflet's default `dragging` grabs touch, so the page can't be scrolled past a 440 px map. Inferred, not tested on a device. | `MarketMap.tsx:89`: `dragging: !L.Browser.mobile`, or a "two fingers to move" overlay |
| B11 | Ugly | copy | client name ending in "s" | "Baghdad Soft Drinks's own brands" | `ExecutiveView.tsx:471`: possessive helper ("Drinks'") |

**Worst-case harness.** It was not built for this review; it is Phase 0. Plan:

- **Toggle:** a dev-only `?data=demo|worst|empty|one` switch.
- **Where the swap happens:** at the `lib/market` load boundary.
- **Fixture shape:** fixtures shaped exactly like `lib/data/market/*.json`.
- **Bar:** a plain segmented bar fixed at the bottom of the page.
- **After the fixes:** it stays, as the regression test.

---

## 3. Design-engineering review (emil-design-eng)

The dashboard is a professional tool opened many times a day. Motion should be crisp and fast,
and should only appear where it says something.

| Before | After | Why |
| --- | --- | --- |
| No `:active` state on `.vm-btn`, `.vm-iconbtn`, `.vm-infobtn` or WatchEye (`vemi-components.css:8,21,203`) | `transform: scale(0.97)` on `:active`, with `transform 160ms var(--vm-ease-out)` | A button must show it heard the press |
| `Drawer` returns `null` when closed (`components/vemi/Drawer.tsx:28`). It slides in over 220 ms, then vanishes in one frame. | Keep it mounted while closing (`data-ending-style`), exit in 160 ms ease-out (faster than the entry) | An element that disappears with no transition feels broken; exits should be quicker than entries |
| Popovers fade in place with a keyframe and have no exit (`Popover.tsx:70`, `.vm-pop` css:199) | `opacity 0 + scale(0.97)` from `transform-origin` at the trigger side, 150 ms ease-out in, 100 ms out | Popovers should grow from their trigger, not from their own centre |
| The StatusChip tooltip opens the instant the pointer touches it (`StatusChip.tsx:72`). Moving the mouse across 16 cards sets off a run of tooltips. | ~400 ms open delay. After one is open, neighbours open at once with no animation (a delay group). | Stops accidental tooltips without making the toolbar feel slow |
| Kit hover rules aren't gated: `.vm-btn--*:hover`, `.vm-iconbtn:hover`, `.vm-input:hover`, `.vm-infobtn:hover`, `.vm-seg__opt:hover`. Tailwind v4 `hover:` is already gated. | Wrap them in `@media (hover: hover) and (pointer: fine)` | On touch, a hover state sticks after a tap |
| Gauge fills jump to the new width when a filter changes (`.vm-gauge__fill`, css:95, width set inline) | Full-width fill with `clip-path: inset(0 calc(100% - var(--pct)) 0 0 round 999px)`, `transition: clip-path 240ms var(--vm-ease-out)`; none under reduced motion | The change is the information. `clip-path` avoids layout work, and `scaleX` would distort the rounded ends. |
| The sidebar collapse animates `width` over 200 ms (`Sidebar.tsx:92`). Each frame reflows the dashboard, re-measures the Leaflet map and redraws charts. | Snap instantly | Animating `width` triggers layout on every frame; the toggle is frequent and gains nothing from motion |
| Toasts: keyframe entry, removed with no exit, a fixed 4.2 s timer that runs on hover and in a hidden tab (`toastBus.ts:38`) | Sonner (see §4), styled with `vm-toast` | Pause on hover and on a hidden tab, interruptible stacking, a proper exit |
| `cubic-bezier(0.22, 1, 0.36, 1)` is repeated inline in 5 rules | Tokens `--vm-ease-out` and `--vm-ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` in `brand/` | One curve, tuned once |
| Notifications popover: Escape doesn't close it (checked in the browser) | Escape and outside click close it; focus returns to the bell | Expected behaviour; currently only the backdrop closes it |
| Hard-coded `pr-14` on `CoverageStrip` (`:40`) makes room for an absolutely placed info icon (`ExecutiveView.tsx:429`), so the progress bar stops 56 px short of the card edge | The InfoTip sits in the strip's header row and the bar runs full width | The bar's right end is meaningful; a gap there reads as "not there yet" |
| The SectionHead actions wrap below the lead on a phone, leaving the ⓘ alone on its own line | Keep ⓘ inline after the title, and put the actions row (e.g. "All 28 findings") under the lead, aligned to the end | Removes the orphaned icon |
| 5 insight cards in a 3-column grid leave a gap in the second row (`ExecutiveView.tsx:582`) | Show 3 or 6 (D2) | Leaves no hole in the grid |
| Brand card "main gap" line repeats the shelf share row above it ("Shelf share 11.1%" twice) and wraps "· main gap" onto its own line | Label/value row: `Main gap` · `Shelf share 11.1%` | Removes the repeat and the orphan |
| Insight cards are clickable only through a small "Open analysis" button, while KPI tiles are clickable as a whole | The whole card opens the drawer (same overlay pattern as KpiCard); keep the button for keyboard users | One rule for "is this a door?" across the page |
| **Keep:** no entry animation or stagger on page load, no count-up on load | — | The page opens tens of times a day, so motion on load would only slow it |

Every motion change needs a `prefers-reduced-motion` rule. Under reduced motion, keep opacity and
colour changes and drop movement.

---

## 4. Library picks (pick-ui-library)

Checked against `package.json` first. Nothing already installed should be swapped out.

| Task on this page | Today | Pick | Notes |
| --- | --- | --- | --- |
| Popover, tooltip, menu, select, dialog, drawer | Built by hand: `Popover.tsx`, `StatusChip.tsx`, `Dropdown.tsx`, the Header notification panel, `Drawer.tsx` + `useOverlay.ts` | **base-ui** | Fixes four gaps found in this review: no Escape on notifications; `Dropdown` declares a listbox but has no arrow-key navigation; no exit animations; two copies of manual "which side has room" code. It provides `data-starting-style` / `data-ending-style` and `--transform-origin`, which every motion fix in §3 relies on. It is unstyled, so the `vm-*` classes and brand rules stay. |
| Toasts | `toastBus` + `vm-toast` | **Sonner** | Keep `pushToast()` as a thin wrapper over `toast()`, so no call site changes; run it `unstyled` with `vm-toast` classes |
| Numbers changing on filter | Plain text | **NumberFlow** (deferred, §7) | Only on filter change, never on load |
| Charts | recharts | recharts ✓ | Already the pick; keep it |
| Animation library | framer-motion 12 (installed, not used in the portal) | none needed | CSS transitions plus base-ui data attributes cover everything in §3 |
| className helpers | `cx` | keep | Bring in cva only if Button variants grow; don't churn |
| State | `useSyncExternalStore` module stores | keep | zustand would just churn working code |

---

## 5. Decisions needed

| # | Question | Recommendation |
| --- | --- | --- |
| D1 | One execution score per governorate: the card composite (shelf vs par) or the mean outlet score? | **Card composite.** It is the documented one, and its components drive "main gap". |
| D2 | How many insights on the dashboard? | **3** (one row). "All 28 findings" is already there for the rest. |
| D3 | KPI movement when filtered: the filtered scope's own movement, or national and labelled? | **Filtered.** The prior month is already loaded. |
| D4 | Below how many outlets does a KPI tile say "Limited sample"? | **The same threshold the insight rules use for `quality: "limited"`**, so the page has one idea of "too few". |
| D5 | A long brand name: wrap or truncate? | **Wrap to 2 lines.** It is what identifies the card. |
| D6 | Number locale | **Latin digits everywhere** (`en-US` formatting), matching the mono figures and charts. Revisit with the Arabic portal. |
| D7 | Basemap | **A label-free light basemap**, with the provider's terms and attribution checked before production. |
| D8 | Add base-ui and Sonner (2 dependencies) | **Yes.** The alternative is patching four hand-built primitives one by one. |

---

## 6. Phases

Each phase is one local commit, checked in the browser with before/after screenshots. Every
phase ends with `tsc`, `eslint`, `npm run brand:check` and `npm test` passing. Nothing is pushed
([[vemi-no-auto-deploy]]).

0. **Worst-case harness.** Dev-only `?data=` switch at the `lib/market` boundary, with `worst`,
   `empty` and `one` fixtures. Small, and it is how every later phase is checked.
1. **Trust and correctness.** T1–T5, B1–B3, B7, B8, B11. Add `lib/format.ts` (numbers,
   plurals, possessive) with unit tests, then route the dashboard's strings through it.
2. **Layout polish.** B4–B6, B9, the CoverageStrip bar, SectionHead on a phone, 3 or 6
   insight cards, the brand card "main gap" row, insight cards clickable as a whole.
3. **Primitives on base-ui, plus Sonner.** In this order: Popover (InfoTip) → Tooltip
   (StatusChip, with a delay group) → Menu (notifications) → Select (filter Dropdown) →
   Dialog/Drawer (retire `useOverlay`). Same `vm-*` look; a keyboard pass on each.
4. **Motion pass.** Easing tokens; press feedback; popover origin and exit; drawer exit; gauge
   `clip-path` transition; hover gating in kit CSS; sidebar snaps; reduced-motion rules.
   This comes after Phase 3 because it builds on base-ui's data attributes. Doing it on the
   hand-built primitives first would be work thrown away.

Phases 0–2 need no new dependencies and can ship alone if D8 is a no.

## 7. Deferred (later phase, on purpose)

- NumberFlow digit transitions on filter change.
- Map touch handling beyond B10's simple fix, such as a gesture overlay.
- A ⌘K command menu (cmdk).
- ~~**Before production:** confirm CARTO's basemap terms for commercial use (T4 moved the map to
  CARTO `light_nolabels`), or swap to a provider with a paid plan.~~ Resolved by
  `docs/PORTAL-UX-PLAN.md` T1: CARTO now demanded an API key, and the map draws Natural Earth
  governorate outlines instead of tiles.
- Dark mode for the portal (next-themes).
- Arabic and RTL as a shipped locale. The RTL probe mostly mirrored correctly thanks to logical
  properties, but charts and copy have not been designed for it.
- The client's own brand colour for "your portfolio" (already deferred in PORTAL-NEUTRAL-PLAN).

## 8. What held up (don't touch)

- **Long client name** in the header ("Baghdad Soft Drinks Industries Company") fits at 1280.
- **Long governorate names** fit in the cards and the ranked bars ("Salah ad-Din Tikrit",
  "Sulaymaniyah (Kurdistan Region)").
- **An Arabic brand name** renders and aligns correctly in its card.
- **RTL mirroring** of the sidebar, header, filters and cards works, because the kit uses
  logical properties.
- **Plurals in InsightCard** for outlet counts and "outlets behind it" are correct.
- **The Market comparison with 0 governorates** says so in its "so what" line.
- **The sticky filter bar** collapsing to a one-line "Showing …" summary works at both widths.
- **Overlays already do the right things:** focus moves into the drawer and dialog, is trapped
  there, and returns to the opener afterwards.
- **Easing:** the existing curve is a strong ease-out, kept at 160–260 ms.

## 9. Build log

### Phase 0 — worst-case harness (a79c74f)

- `lib/market/fixtures.ts` reshapes the shipped payload at the `lib/market` load boundary.
  Same shapes, no component edits.
  - `?data=worst`: long product-line, outlet, retailer and auditor names, an Arabic competitor,
    a client name ending in "s".
  - `?data=empty`: the first day of a cycle, nothing audited.
  - `?data=one`: one audited outlet, one day left, one follow-up.
  - `?data=demo`: as shipped; clears the switch.
- Kept in sessionStorage, applied on `/portal` routes only, always `demo` in production.
- `components/portal/DevDataBar.tsx` is the bar at the bottom of the portal (dev only). A switch
  is a full reload, because the payload is built when the data module loads.
- Not yet in the fixture: very large impact numbers (B5). Add them with Phase 2.

### Phase 1 — trust and correctness

- **T1.** The Market comparison reads the governorate cards' own figures for every measure (the
  composite for the score, the same rate definitions as the KPI tiles for the rest). Cards and
  bars now agree: Nineveh 87 … Karbala 82.
- **T2 / B1.** A view with no audited outlet shows one header with what is missing and a way
  out ("Reset filters", or the previous cycle). There is no headline, alert or tiles.
  `kpiReadings()` (`lib/market/filters.ts`) keeps "nothing measured" apart from 0, and
  `KpiCard` shows "—" and "No reading in this scope".
- **T3 / B2.** Movement is the filtered scope against the same filters a cycle earlier
  (`kpiMovement()`), and the prior cycle follows the month filter.
  - Sparklines use the trend line for the same scope (market, one governorate or one channel),
    or show none, and they end on the tile's own figure.
  - Found while fixing: the old movement read the last two points of `trends.market`, which
    are the *planned* Oct and Nov cycles. The tiles were showing Nov − Oct as "vs Aug 2026".
- **T4.** The basemap is CARTO `light_nolabels`. See the production note in §7.
- **T5.** Tiles say "7.4 pts to target" and "2.1 pts above target".
- **B3.** `count()` / `plural()` are used across the dashboard, the coverage strip, the insight
  templates (`insights.ts`) and the outlet drawer issues (`pos.ts`).
- **B7.** Ranked bars and the comparison table use fixed decimals: 0 for the composite, 1 for
  rates.
- **B8.** `lib/format.ts` (`fmt`, `count`, `possessive`, `LOCALE = "en-US"`), with tests.
  Every bare `toLocaleString()` in the portal now passes `LOCALE`.
- **B11.** "Baghdad Soft Drinks' own brands".

Still open after Phase 1:

- **D9 — resolved 14 Nov 2026: one definition.** The execution score is now one function,
  `executionComposite()` (`lib/market/composite.ts`). It pools each measure across every
  reading in scope, scores shelf against the contracted par and renormalises over the
  components that have readings.
  - Every surface reads it: the KPI tile (`kpi.score`), the governorate cards and comparison,
    the Performance page, reports, and the watchlist at every scope.
  - The generator's trend history (`aggregate()` in `scripts/build-market-data.mjs`) now pools
    all six KPIs the same way. It used to average per-outlet figures and counted the -1
    "not applicable" marker as a reading. Only `trends.json` changed.
  - `lib/market/composite.test.ts` checks every month and every governorate against the app.
  - Results: Iraq reads 84 (was 82). Baghdad reads 83 on its tile and on its card (was 81 and
    83). The September price-compliance history point is 92.1% to match its tile (was 90.8%).
  - The movement detection floors (1.8 pts for the score) were bootstrapped on the old
    statistic. Re-run `scripts/calibrate-insights.mjs` before trusting a "flat" at the margin.
  - `movement()` in `lib/market/performance.ts` had the same planned-month bug as the
    dashboard. It is now cut at the month on screen.
- `insights.ts` "fewer SKUs than its format" carries `impact.unit: "outlets"` for a count of
  SKUs. The label is now right, but the unit is wrong. The fix needs the unit union widened.
- In the `empty` and `one` fixtures, a Basra competition insight still appears. It reads the
  shipped trends, not the reshaped month. Check whether the rule should require outlets in
  scope.

### Phase 2 — layout polish

- **B4 (D5).** Brand names wrap to two lines (`line-clamp-2`, full name on hover) instead of
  truncating to one.
- **B5.** The insight impact figure sits on its own line at 28px. The unit goes beneath it at
  14px. The worst fixture now carries three times the facings, so impacts reach seven digits
  ("1,643,580 contested facing-days"). Shares and rates are unchanged.
- **B6.** The insight label ("High · Respond to competition") is one line: the outlet count
  moved to the badge row and the letter-spacing is 0.06em. It fits at 1280, the narrowest
  three-column width.
- **B9 (D4).** KPI tiles carry "Limited sample" below `LIMITED_OUTLETS` (5), the insight rules'
  own floor.
- **B10.** On touch devices the map no longer captures one-finger drags, so the page scrolls
  past it. Panning there is by the zoom controls only; the gesture overlay stays deferred.
- **Coverage strip.** The ⓘ sits in the strip's header row, and the bar runs to the card edge.
- **Section heads.** A new `info` slot keeps the ⓘ after the title's last word at every width.
  Actions stay at the end when they wrap.
  - Found while checking: a mid-line ⓘ on a phone opened its panel off-screen. `InfoPopover`
    now shifts the panel inside the content area when neither side has room.
- **D2.** Three insight cards, one row.
- **Main gap.** One label/value row (`MainGap`) on the brand and governorate cards. The brand
  card drops the figure when the main gap is shelf share, which the row above already shows.
- **Whole insight card opens the analysis.** The overlay is hidden from keyboard and screen
  readers, so "Open analysis" stays the one control they reach.
- **In passing.** The brand and governorate cards named their window "vs Aug 2026" whatever the
  month filter said. They now take the dashboard's window, and say "no earlier cycle" for April.

Still open after Phase 2:

- In the worst case, a brand name that needs both lines ("Mountain Dew Code Red Zero Sugar"
  at 1280) is still cut on the second line. That card's score row then sits one line below
  its neighbours. Holding two lines open on every card would fix it, but it costs 28px on
  every card in the common case. Not done.
- An insight headline that runs to three lines still sets that card's figure lower than its
  neighbours.

### Phase 3 — primitives on base-ui, plus Sonner

Two dependencies, pinned: `@base-ui/react` 1.9.0 and `sonner` 2.0.8. Same `vm-*` look; every
control below had a keyboard pass in the browser (open, move, pick, Escape, focus return).

- **Popover (InfoTip).** `InfoPopover` is a base-ui Popover. base-ui keeps the panel inside the
  viewport, so the Phase 2 shift code and the old "which side has room" code are gone. A panel
  without a title takes the button's label as its name.
- **Tooltip (StatusChip) → a Popover that opens on hover, not a Tooltip.** base-ui disables
  tooltips on touch, and its guidance is a hover-opening Popover for explanations. The chip's
  reasoning is something a phone user needs, so the chip is now a button (`vm-chipbtn`): hover
  opens it after 250 ms; a click, tap, Enter or Space opens it too. A click on the chip no
  longer reaches the row or tile it sits in. The delay group went with the Tooltip.
- **Menu (notifications) → a Popover, not a Menu.** The rows are things to read, not actions; a
  menu would promise each one does something. Escape and an outside click now close it, and
  focus returns to the bell (the original bug).
- **Select (filter Dropdown).** A base-ui Select, single or multiple. Arrow keys, typing to
  jump, Enter or Space to pick, Escape to close; the list stays open while picking several.
  The callers' toggle API is unchanged.
  - `BlockMenu` (custom reports) holds Dropdowns, so it moved to a Popover too. The hand-built
    one closed itself whenever one of its Dropdown options was picked; now picking keeps it
    open, and Escape closes one layer at a time.
- **Dialog / Drawer.** Both on base-ui Dialog; `useOverlay` is deleted. Focus lands on the panel
  (not the close button), stays in, and returns to the opener. A click on the empty area beside
  a centred dialog still closes it, as before.
- **Sonner.** `pushToast(text, kind)` in `components/vemi/Toast.tsx` renders the brand
  `vm-toast` through `toast.custom`. One `<VmToaster />` in the portal layout replaces
  `ToastHost` and the six per-page `useToasts` hosts. `lib/market/toastBus.ts` re-exports
  `pushToast`, so its call sites did not change. Hover pauses the timer; swipe dismisses.
- **`Surface` (new, `components/vemi/Surface.tsx`).** base-ui portals popups to `<body>`, outside
  `[data-surface="portal"]`, where the status colours would resolve to the website's. The
  portal layout's scope element is now a `Surface`, which is also the container every kit
  popup mounts into.

Still open after Phase 3:

- Toasts pushed just before a full page load are lost (e.g. "Deleted …" on custom reports,
  which navigates with `location.href`). Same as before; a client-side navigation would keep it.
- The kit's `data-surface="portal"` specimen on `/kit` has no popups, so it stays a plain div.

### Phase 4 — motion

Checked frame by frame in the browser (computed opacity, transform and clip-path sampled each
frame), with the pane in view: a hidden pane throttles frames and gives false readings.

- **Tokens.** `--vm-ease-out` (the existing strong ease-out) and `--vm-ease-drawer` in
  `brand/tokens.css`. The five inline `cubic-bezier`s now use them.
- **Press feedback.** `scale(0.97)` on `:active`, 160ms, for `.vm-btn`, `.vm-iconbtn`,
  `.vm-infobtn`, the status chip, the filter triggers and WatchEye.
- **Popovers grow from their trigger.** `.vm-pop` and the new `.vm-float` (notifications, block
  menu, filter list) use base-ui's `--transform-origin`: opacity and `scale(0.97)`, 150ms in,
  100ms out. Measured: in over ~150ms, out over ~100ms. base-ui marks a keyboard dismissal
  (Escape) instant, and the CSS honours `data-instant`, so Escape closes without motion.
- **Status chips.** The delay group from §3, kept in `StatusChip.tsx` (base-ui's Popover has
  none): the first chip opens after 400ms; while one is open, and for 300ms after, a neighbour
  opens at once with no animation. Measured: 422ms, then 16ms.
- **Dialog, drawer, scrim exits.** On `data-starting-style` / `data-ending-style`. The drawer
  slides in over 260ms on the drawer curve and out in 160ms (measured 163–169ms); the dialog
  scales from its centre; the scrim fades.
  - Found while checking: drawers that rendered `null` until opened (InsightDrawer,
    BlockPicker) mounted already open, so base-ui had no change to animate, and PosDrawer
    cleared its content on close, so it would have slid out empty. They now stay mounted and
    read their content through `useLastPresent()` (new, `components/vemi/useLastPresent.ts`),
    which holds the last selection while the exit plays.
- **Gauges.** The fill spans the track and is revealed by `clip-path` to `--pct`, gliding over
  240ms when a filter changes (measured: 60.5% → 74.2% in ~240ms). Nothing moves on first paint.
  RTL clips from the other side.
- **Hover gating.** Kit `:hover` rules sit in `@media (hover: hover) and (pointer: fine)`, so a
  tap on a phone no longer leaves a hover state behind.
- **Sidebar.** The collapse snaps; it no longer animates `width`.
- **Reduced motion.** Fades and colour stay; press scale, popover scale, dialog scale and the
  drawer slide go (the drawer fades instead); gauges jump.

Still open after Phase 4:

- ~~Opening or closing an insight drawer took about 200ms in a dev build before the drawer
  moved.~~ Fixed after Phase 4: `useDecisions(view, rows = [])` made a new array each render,
  so its `useMemo` never hit and the whole insight engine re-ran on every render of the
  Dashboard, Insights and Competition pages. A shared empty list fixes it. Measured with React
  Profilers in the dev build: the dashboard's own render went from 50–124ms to 0.3ms; open,
  close and the map's measure switch went from ~210–225ms to 52–67ms. What remains is the
  sections re-rendering (KPI tiles the largest, ~12–18ms in dev); not measured in a production
  build.
- On the yellow (average) band, the clipped fill loses its 1px edge at the moving end. The top,
  bottom and start edges still carry it.

