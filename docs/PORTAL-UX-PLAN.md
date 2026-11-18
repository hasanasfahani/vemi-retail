# Client portal — UX plan

Status: **PD1–PD12 approved as recommended (15 Nov 2026). All six phases built (18 Nov 2026, §11).**

Scope: all twelve `/portal` pages, as a full-access client and as a prospect. Prospects see seven
of the pages behind "Not in your plan". This plan comes after the Executive Dashboard plan
(`docs/DASHBOARD-UI-PLAN.md`, complete), which fixed the dashboard's own numbers, layout,
controls and motion. The work here covers the rest of the portal and how its pages fit together.

**How it was reviewed.** A senior-director design critique (structured with `design-critique`)
of the local dev server, with sample data.

- **Pages and widths:** every page at 1280 px; Competition, POS Explorer and Performance at 390 px.
- **Roles:** both the admin role (`vemi.portal.role`) and the visitor role.
- **Tools:** headless Chromium for full-page captures, and the in-app browser to confirm the map
  tiles.
- **Not checked:**
  - a real phone;
  - 200% zoom;
  - a screen reader pass;
  - Arabic or RTL;
  - a production build;
  - the Shelf, Pricing, Assortment and POSM tabs beyond their stat-tile rows.

**House rules.**

- [[vemi-mvp-scope-rule]]: the simple version first; what is deferred is listed in §9.
- `brand/` tokens only.
- One AlertChip per view.
- Status colours on chips and marks only, never on chart series.
- `npm run brand:check` passes at the end of every phase.

**The PRD wins** ([[vemi-portal-prd]]). This plan does not re-argue anything the PRD fixes:

- the composite execution score;
- severity on insight cards;
- IQD as the ranking currency;
- the dashboard's PRD sections A–E, including the clustered-point map, the KPI sparklines and
  the Market comparison chart.

Brand rule 7 ("every metric shows `asOf` and `base`") also stays: the critique's idea of stating
the date once per section is withdrawn here.

---

## 1. Trust fixes (fix first)

These make the portal show something broken or untrue.

| # | What a client sees | Evidence | Fix |
| --- | --- | --- | --- |
| T1 | **Every map is stamped "API KEY REQUIRED".** This covers the Dashboard ("Where it is happening"), Competition ("Who leads where") and the Monthly Report map. | Confirmed in the in-app browser as well as headless. `components/market/map/MarketMap.tsx:107` loads CARTO `light_nolabels` with no key. | PD1 |
| T2 | **Historical Trends reads planned future months.** The chart runs to Nov 2026 while the page says "As of 21 Sep". The headline compares Apr with Nov. "Outlets audited 430" is November's planned figure, where every other page says 742. The tile says "8 cycles" and the description says "Six cycles". | `app/portal/trends/TrendsView.tsx:130-133` takes the first and last points of the whole `trends.market` series; `:234-238` (the tile); `:206` (the description). The PRD says "April → September 2026". | Cut every series at the selected month, the same rule as `kpiMovement()` and `movement()`. Tiles read the selected month. Derive the cycle count from the cut series. |
| T3 | **The Monthly Report contradicts the dashboard.** Its "Market score" shows Basra, Erbil and Nineveh at 83, 83 and 83. The dashboard says 85, 85 and 87. Its "Geographic performance" list uses the same numbers. | `lib/market/report.ts:123-142` still averages per-outlet scores, the method retired by dashboard decision D9. | Use `executionComposite()` per governorate. Extend `composite.test.ts` to check the report against the app. |
| T4 | **Competition's four stat tiles are unreadable.** The "MEASURED" badge sits on top of the label ("SHELF ● MEASURED GAP TO LEADER", one word per line). | `app/portal/competition/CompetitionView.tsx:186` and its three neighbours | Move the badge out of the label row, or drop it (PD3) |
| T5 | **Competition seems to contradict itself.** The headline says "Coca-Cola holds 4.6 pts more of the shelf than Pepsi". The next section says "Your portfolio out-shelves Coca-Cola in every governorate". Both are true, one for the brand and one for the portfolio, but the switch is never named. | `CompetitionView.tsx:126` (the Shelf battle sentence) against the page headline | Name the comparison in both sentences: "Pepsi, the brand, …" and "Your portfolio (Pepsi, 7UP, Mirinda, Mountain Dew) …". |
| T6 | **The prototype shows through.** | Four lines (below) | Remove the "in this browser" lines. Move "Reset the queue" into the dev-only data bar (PD12). |
| T7 | **Users & Settings has no way to invite or change anyone,** but the prospect teaser promises "Invite users by role". | `app/portal/users/UsersView.tsx` (no action); `components/portal/LockedOverlay.tsx:40` (the promise) | PD7 |

The T6 lines:

- "Requests raised here … live in this browser only. Reset the queue." (`app/portal/actions/ActionsView.tsx:136`)
- "Reports live in this browser until there is a server …" (`app/portal/reports/custom/ReportsIndexView.tsx:108`)
- "Notification types enabled in this browser" and "Preferences are stored in this browser only …" (`UsersView.tsx:121, :143`)
- "Figures pinned in this browser" (`app/portal/watchlist/WatchlistView.tsx:245`)

---

## 2. Card anatomy

**The standard, for every card in the portal:**

| Level | Content | Treatment |
| --- | --- | --- |
| Read in 1 second | Label, value, status chip | Largest and darkest |
| Read while scanning | Gap and movement, one line each | Normal text |
| On demand | `asOf` · base, ⓘ, watch eye, confidence when it is not "Measured" | Muted, smaller. Still present on every metric (brand rule 7). |

| # | Before | After | Why |
| --- | --- | --- | --- |
| C1 | **KPI tile** (`components/market/KpiCard.tsx`): the target appears three times (gauge marker, "target 95%", "7.4 pts to target"). The sparkline has a filled area and a strong dashed target line, so it competes with the value. | One line, "7.4 pts to the 95% target", beside the gauge. Lighter sparkline: thin line, no fill, faint target. The sparkline stays because the PRD requires it. | Each idea once; the value reads first |
| C2 | **"Measured" badge on every chart card and many tiles** (`components/vemi/ConfidenceBadge.tsx`). About 20 on Competition alone. | Show the badge only where quality varies: Estimated, Stale, Modelled. "Measured" goes into "How to read this" (PD3). | Brand rule 8 says "where data quality varies". A badge on everything signals nothing. |
| C3 | **Insight card** (`components/market/InsightCard.tsx`): a red ↘ arrow on every headline (`:130`); "123 outlets" twice (badge row, and "123 outlets behind it"); the impact is led by "547,860 contested facing-days". | Arrow only on wins, the exception. Drop "… behind it" when it repeats the badge-row count. Lead with IQD where the finding has a value, "≈ 91m IQD at stake", with facing-days beneath it (PD2). | The arrow carries no information when every finding is a loss. Money is the PRD's ranking currency, and the report already ranks by it. |
| C4 | **A row of stat tiles under every headline** (`components/market/ui/StatCard.tsx`). About half repeat the headline or count something nobody acts on. | A tile stays only if it is a decision input the headline doesn't already state (PD4). The per-page list is below this table. | Fewer, stronger numbers; content starts sooner, especially on a phone |
| C5 | **Phone:** stat tiles stack one per row with full padding. On POS Explorer the table starts more than two screens down. | Two tiles per row, compact, below 640 px | The page's real content reaches the first screen and a half |
| C6 | **Three lines of text before each chart:** title, descriptive subtitle, then the "so what" sentence | Title and "so what" stay visible. A subtitle that only describes the chart ("Share of measured facings, 100% stacked") moves into "How to read this". | One less reading step on every card |
| C7 | **Names cut where there is room:** Price position "Coca-…", "Mount…" (`CompetitionView.tsx:397`); Setup brand cards "Coca-…", "Baghdad Sof…", "RC Bottling I…" (`app/portal/setup/SetupView.tsx:190`) | A wider label column on Price position. Setup brands in three columns, or as a table. | A brand name is how the reader identifies the row |
| C8 | **Duplicated text:** | The duplicates, listed below, are removed | Repetition reads as filler |

The C8 duplicates:

- The Insights page's description and section subtitle both say "Ranked by size …".
- The Trends chart's sentence repeats the page headline word for word.
- The Watchlist says "Nothing … on the watchlist yet" as both page title and card title.
- Custom reports offers "New report" and "Build one" side by side.

**C4, the tile list:**

| Page | Today | Keep |
| --- | --- | --- |
| Performance, Availability tab (`AvailabilityTab.tsx:98-160`) | Listings checked, Gaps found, Outlets audited, Execution score, under a header card that already shows the gaps and outlets affected | None: the header card carries the tab's numbers. Check the other four tabs (`PosmTab.tsx:95+`, `PricingTab.tsx:147+` …) against the same rule. |
| POS Explorer (`app/portal/pos/PosView.tsx:250-262`) | Outlets audited, With an open issue, In a follow-up, In this view | The first three. "In this view" repeats the "Table · 742" label. |
| Follow-up Audits | Active requests, POS requested, POS scheduled (the same 236), POS revisited, Completed | Active requests, Outlets revisited (of requested), Results (improved / worsened) |
| Insights | Findings 28, High priority 7 with a *Critical* chip, Competitive 7, Outlets behind them 194 | Competitive and Outlets behind them. The first two are in the headline, and a band chip doesn't belong on a severity count (W2). |
| Trends | Two score tiles, Outlets audited, Repeated outlets | The two score tiles and Repeated outlets |
| Users & Settings | Client users, Field auditors, Follow-up requests, Alerts on | None: it's an admin page (PD5) |

---

## 3. Words and units

| # | Problem | Rule | Where |
| --- | --- | --- | --- |
| W1 | One place has four names: outlets, POS, doors, listings | **Outlet** in all client copy. **POS** only in the page name "POS Explorer" (PRD) and in outlet IDs. **Listing** only where it means an SKU × outlet pair (correct today). **Doors** nowhere. | "affected POS" `ActionsView.tsx:219`, `components/market/RequestFollowUp.tsx:156`; "doors" `TrendsView.tsx:189, :211, :261`; Setup "1,000 POS", "400 POS" |
| W2 | Severity (High / Medium) and status bands (Critical … Strong) are mixed in one place | Both stay, because the PRD requires both. A band chip never sits on a severity count. | Insights "High priority" tile |
| W3 | Findings go by four names | One item is a **finding**. The dashboard section takes the PRD's own title, **"What needs attention"**. "Competitive findings" stays. The report keeps "Biggest risks" (PRD report structure). | `app/portal/ExecutiveView.tsx:674` ("Key decision insights") |
| W4 | Gaps between rates shown as % | **pts** everywhere | `components/market/KpiGapBar.tsx:110-114` ("GAP −7.4%" on every Performance tab) |
| W5 | Counts shown with a decimal ("9.0", "2.0") | Integers for counts | Heat map, `app/portal/performance/tabs/AvailabilityTab.tsx:320` |
| W6 | Visit dates as "09-13" | "13 Sep" | `PosView.tsx:167` (`auditedAt.slice(5)`) |
| W7 | Sentence headlines on admin pages ("5 people use this workspace, with 4 of 5 alerts switched on") | Admin pages get a plain title and one line of purpose (PD5). Analysis pages keep their sentence headlines. | Setup, Users & Settings |
| W8 | A methodology note sits in a subtitle ("the client gets no favourable denominator") | It moves into "How to read this" | Competition scoreboard |

---

## 4. Charts

| # | Before | After | Where |
| --- | --- | --- | --- |
| V1 | Rates that differ by 2–3 points drawn as bars from 0 to 100%. The bars look identical, while the sentence above says "Pepsi trails in Hypermarket, 88.7% against 91.1%". | A dot plot against the target line, the pattern "Availability by SKU" already uses (PD6) | Availability by governorate and by channel (`AvailabilityTab.tsx:203`). The same check applies on the other tabs, and on Market comparison when a rate is selected. |
| V2 | Availability by channel: the legend runs past the card edge, and the axis drops the "Supermarket" label | Solved by V1. Until then: the legend wraps, and every tick is labelled. | `AvailabilityTab.tsx:203` |
| V3 | "Where each SKU is failing" colours raw counts in status colours. Baghdad has 3–4× the outlets, so it is always red. | Out-of-stock **rate** per SKU × governorate, on a neutral one-hue ramp (`brand/` tokens) | `AvailabilityTab.tsx:320` (breaks the status-colour rule) |
| V4 | Price position bars in green and yellow | Neutral series colour; direction shown by the bar's side and the signed figure | `CompetitionView.tsx:397` (breaks the status-colour rule) |
| V5 | Price against shelf: labels overlap (Pepsi on Coca-Cola, 7UP on Mirinda); odd ticks (y-axis tops at 46%; x-axis 739 / 769 / 799) | Round-number ticks and direct labels placed so they don't collide. If the labels can't be cleared, a small table beside the chart instead. | `CompetitionView.tsx:382`, `lib/market/competition.ts:146` |
| V6 | The Trends line is smoothed between monthly points, and the dashed target line looks like the dashed "core panel" line | Straight segments with a marker on each month. The target becomes a thin labelled rule ("target 85"), clearly different from the core-panel series. | `TrendsView.tsx` |
| V7 | Cards in a row stretch to the tallest, leaving dead space (Availability by channel, Availability by SKU) | Pair cards of similar height, or let each size to its content | Performance |
| V8 | After T1 the map still has no geography: no labels, and nothing to say where Baghdad is | Governorate outlines and names under the PRD's clustered points (comes with PD1 option c) | `MarketMap.tsx` |

---

## 5. Tables and controls

| # | Before | After | Where |
| --- | --- | --- | --- |
| K1 | POS Explorer at 1280 px cuts off the Issues column, the most useful one, behind a sideways scroll | Column order Outlet · Score · Issues · Visit, then the measures, so the useful columns fit first | `PosView.tsx` |
| K2 | Plain browser dropdowns beside the new base-ui filters | The base-ui `Dropdown` | Score filter `PosView.tsx:280`; Follow-up filters `ActionsView.tsx:476`; the map and Market comparison measure pickers `ExecutiveView.tsx:827`; table facets `components/market/ui/DataTable.tsx:191` (the drawer's Governorate and Channel) |
| K3 | Follow-up status badge wraps ("IN / PROGRESS"). The Revisit result cell stacks four lines, including "floor 9.8pt". | Badge never wraps. The cell shows the result chip plus one line, "49.6% → 87.5% · +37.9 pts on 39 of 41". The floor moves into the row's expanded detail. | `ActionsView.tsx` |
| K4 | The Insights category tabs run off the edge ("Respond t…") with no hint they scroll | A fade at the edge that shows more, or the tabs wrap | `app/portal/insights/InsightsView.tsx:79` |
| K5 | POS Explorer mixes bold and regular percentages with no stated meaning | State it in "How to read this", or drop the bold | `PosView.tsx` |

---

## 6. The client journey

| # | Step | Today | Change |
| --- | --- | --- | --- |
| J1 | Monday check-in (Dashboard) | Order: coverage → KPIs → brands → insights → governorates → map → comparison. The decisions are third, about 1,800 px down. | Back to the PRD order with the decisions third: A coverage → B market health → C "What needs attention" → Portfolio brand health → D map → E Market comparison, with the governorate cards as its detail (PD8) |
| J2 | Check-in on a phone | The sample banner, header and six filters fill a third of the first screen | Filters start collapsed as the existing "Showing … Edit filters" bar |
| J3 | Track a fix (Follow-up Audits) | The headline measures activity: "183 of 236 requested outlets have been revisited" | Lead with the outcome, e.g. "3 of 5 fixes held; shelf share got worse" (PD10, `ActionsView.tsx:130`) |
| J4 | Report upward (Monthly Report) | "Biggest risks" ranks single outlets (2,160 facing-days) next to market findings (547,860). The Insights page folds single outlets into their market finding. | Use the Insights page's ranking (`report.ts:89`), so both pages agree on what matters most |
| J5 | Monitor (Watchlist) | Empty until the client finds the eye icon | Pre-filled on first visit with the KPIs that are off target, marked "Suggested" and removable (PD11) |
| J6 | Navigate | The "This month" box at the bottom of the sidebar repeats the coverage strip and hides the Admin group on a laptop-height screen | Remove it (PD9) (`components/market/Sidebar.tsx:229`) |
| J7 | Prospect mode | Seven of the twelve menu items open the same "Not in your plan" card, but only Consumers shows a padlock in the menu | A padlock on every item the visitor's plan doesn't include (`Sidebar.tsx:143` already draws `locked`; extend it to role-locked items) |

---

## 7. Decisions (all approved as recommended, 15 Nov 2026)

| # | Question | Recommendation |
| --- | --- | --- |
| PD1 | Map background: (a) a CARTO API key, which means an account and commercial terms; (b) another provider that needs a key; (c) no tiles, with governorate outlines drawn from Natural Earth admin-1 (public domain) | **(c) for now.** No key, no terms risk, and it brings the geography V8 asks for. The PRD's clustered, colour-coded points stay on top. A street-level background goes to §9 for production. |
| PD2 | Insight cards lead with IQD where the finding has a money value | **Yes.** IQD is the PRD's ranking currency, and the report already ranks by it. Findings without a money value keep their own unit. |
| PD3 | Show the confidence badge only where quality varies | **Yes.** It matches brand rule 8's wording. "Measured" moves into "How to read this". |
| PD4 | The stat-tile rule and the per-page list in §2 | **Yes, as listed** |
| PD5 | Plain titles on admin pages (Setup, Users & Settings) | **Yes** |
| PD6 | Rates in a narrow range: dot plot against target, or bars with a zoomed axis | **Dot plot.** A bar that starts at 80% exaggerates the difference. |
| PD7 | Users: add a simple Invite dialog (name, email, role; the row shows "Invited"), or remove the promise from the teaser | **Add it,** front end only like the rest of the portal |
| PD8 | Dashboard order (J1) | **As in J1.** It follows the PRD's A–E order and puts the decisions third. |
| PD9 | Remove the sidebar "This month" box | **Remove it.** The coverage strip and the report carry the same figures. |
| PD10 | Follow-up Audits leads with the outcome | **Yes** |
| PD11 | Pre-fill the Watchlist with off-target KPIs | **Yes**, marked "Suggested" and removable |
| PD12 | Move "Reset the queue" into the dev-only data bar | **Yes.** Clients never need it. |

---

## 8. Phases

Each phase is one local commit, checked in the browser with before/after screenshots:

- 1280 and 390 px;
- admin and visitor roles;
- `?data=worst`, `empty` and `one`.

Every phase ends with `tsc`, `eslint`, `npm run brand:check`, `npm test` and
`npm run market:check` passing. Nothing is pushed ([[vemi-no-auto-deploy]]).

1. **Trust.** T1–T7, with V8 if PD1 is (c). Needs PD1, PD7 and PD12.
2. **Words and units.** W1–W8. Mostly copy, so low risk; it comes before the card work because
   the cards' text changes. Needs PD5.
3. **Card anatomy.** C1–C8. Needs PD2–PD4.
4. **Charts.** V1–V7. Needs PD6.
5. **Tables and controls.** K1–K5.
6. **Journey.** J1–J7. Needs PD8–PD11.

Phases 2, 4 and 5 don't depend on each other and can be done in any order after Phase 1.

## 9. Deferred (later, on purpose)

- **Hover-to-reveal for ⓘ and the watch eye on desktop.** The eye is the only way into the
  Watchlist, so hiding it costs discovery. Revisit after J5.
- **A real read-only example on each locked page,** for prospects (e.g. POS Explorer with ten rows).
- **A compact list view for the Insights page,** sorted by IQD.
- **A street-level map background** from a provider with commercial terms, before production.
- **Names for the other twelve governorates on the map,** with placement that avoids the
  clusters at every zoom (Phase 1 names only the six audited ones).
- **Removing an invited user,** and changing someone's access from the list.
- **Kit-wide typography:** small monospace capitals for labels, table headers and footers →
  sentence-case at a larger size. This is a brand-level change and needs the brand doc updated
  first.
- **An accessibility audit:** screen reader pass, 200% zoom, measured contrast of the muted mono
  labels.
- **Equal-height insight cards** leaving space above the button.
- **Arabic and RTL; dark mode** (as in the dashboard plan).

## 10. What held up (don't touch)

- **Sentence headlines** on the analysis pages; the **"so what"** line on every chart; the
  **"How to read this" and "As of · base"** footers.
- **The insight → drawer → Request follow-up → verification loop,** where verification re-runs
  the rule that raised the request.
- **The sticky "Showing … Edit filters" summary.**
- **The Watchlist and Custom reports empty states,** each with a clear next step.
- **Status chips** that carry a word, a glyph and a colour.
- **The Monthly Report structure** (PRD 1–8) and its IQD-ranked opportunities.
- **The Competition scoreboard's "Your brand" outline.**
- **No sideways page scroll at 390 px** on any page checked.
- **The KPI targets in Setup:** a slider paired with a number input.

## 11. Build log

### Phase 1 — trust (18 Nov 2026)

Checked in the browser at 1280 px on Dashboard, Competition, Trends, Monthly Report, POS Explorer
(map tab), Follow-up Audits and Users & Settings. `tsc`, `eslint`, `brand:check` (0 errors),
`npm test` (291, one new) and `market:check` pass.

- **T1 / PD1 / V8 — the map.** `MarketMap.tsx` draws Iraq's 18 governorates from Natural Earth
  admin-1 (public domain), simplified to 21 KB in `lib/data/geo/iraq-governorates.json` and
  loaded with the map. The CARTO tiles and the tile-pane filter in `globals.css` are gone; the
  attribution reads "Boundaries: Natural Earth". The six audited governorates are white and
  named beside their capital; the other twelve are shaded and unnamed. All four maps (Dashboard,
  Competition, Report, POS Explorer) take it.
  - Found while checking: the cluster plugin refuses to run without a maximum zoom, which the
    tile layer used to supply. The map now sets `minZoom: 5, maxZoom: 14`.
  - Names are placed per governorate (`LABEL_PLACE`) on the side away from the country-zoom
    cluster, and drawn under the markers so a count is never covered.
- **T2 — Trends.** Every series is cut at the selected month (`TrendsView.tsx`): the chart runs
  Apr–Sep, "Outlets audited" reads 742, and the cycle count is derived ("6 cycles").
  - Found while checking: the core panel moved −2 from April, inside its own 2.66-pt detection
    floor, so the tile said "flat" while the headline said "fell 2". The headline now reads the
    same floors as the tiles (`MARKET_FLOOR`, `CORE_FLOOR`): "Execution score fell 3 across the
    half; on the same 400 doors it held flat." The mockup's "fell 2" was wrong for that reason.
- **T3 — the Monthly Report.** `report.ts` takes the governorate score from
  `governorateHealth()`: Market score and Geographic performance now read Nineveh 87, Najaf 86,
  Basra 85 … as the dashboard does. `composite.test.ts` checks the report against the cards.
- **T4 — Competition tiles.** `StatCard` no longer puts the confidence badge in the label row.
  It shows only the exceptions (estimated, stale), below the value; "measured" is not badged on
  tiles. This is PD3 for tiles; chart cards keep their badge until Phase 3.
- **T5 — Competition wording.** The headline names "Pepsi, the brand"; the Shelf battle
  sentence names "your portfolio (Pepsi, 7UP, Mirinda, Mountain Dew)" from `portfolioBrands`.
- **T6 / PD12 — the prototype showing through.** Removed or reworded on Follow-up Audits,
  Custom reports (index and not-found), Users & Settings (two places), Watchlist (two places)
  and the Monthly Report's share toast. "Reset the queue" is now "Reset follow-ups" in the
  dev-only data bar (`DevDataBar.tsx`), and reloads the page.
- **T7 / PD7 — Invite.** "Invite user" on the Users card opens `InviteDialog.tsx`: full name,
  work email, job title (optional), access (Read only / Read & act / Full access) and markets.
  Invitees join the list as "Invited" with their email and markets, are kept under
  `vemi.invites.v1`, and a second invite to the same email is refused. Nothing claims an email
  was sent. `Dropdown` gained a `block` (full-width) option for use in forms.
  - Found while checking: a dropdown list opened inside a dialog drew behind it (popups at
    z-index 50, dialogs at 60). `.vm-positioner` is now 70, above dialogs and drawers.

Left as it was, for later phases: "doors" and "POS" in copy (W1), the stat-tile rows (C4), the
map's other twelve names (§9). `scripts/check-market-data.mjs` still reads the trend file to
November for its own "declined across the half" check; it is not client-facing.

### Phase 2 — words and units (18 Nov 2026)

Checked by scanning the visible text of all twelve pages and the five Performance tabs (headless,
details opened) for "POS" meaning an outlet, "door", "this browser", "Key decision insights" and
"MM-DD" dates: none left. Spot-checked in the browser. `tsc`, `eslint`, `brand:check`,
`npm test` (293, two new) and `market:check` pass.

- **W1 — outlets.** "POS" as a noun for an outlet is gone from client copy: Setup ("1,000
  outlets", "400 outlets"), Follow-up Audits (tile labels, the scope column, the governorate
  rows, the share text), the follow-up request dialog, gap downloads (toast, file preamble, and
  the CSV columns "Outlet ID", "Outlet name"), the Performance header ("292 outlets affected"),
  the report's Geographic performance and the notifications panel. Counts go through `count()`,
  so one outlet reads "1 outlet". "Door" is gone from every visible string: the Trends headline,
  legend and explainer, Competition, the POSM, Assortment and Availability tabs, the report, two
  insight templates, the outlet drawer's recommendation, the follow-up verification formula and
  the critical-out-of-stock notification. "POS Explorer" stays as the page name (PRD); comments
  and variable names were left alone.
- **W2.** The Insights "High priority" tile no longer carries a band chip.
- **W3.** The dashboard section is "What needs attention", the PRD's own title.
- **W4.** `KpiGapBar` shows a gap between rates in points ("−7.4 pts") on every Performance tab.
- **W5.** The heat map prints a whole number as a whole number ("9", not "9.0"); fractional
  values keep their decimal.
- **W6.** Visit dates read "13 Sep" (`dayMonth()` in `lib/market/asOf.ts`, tested) in POS
  Explorer and in the follow-up before/after evidence.
- **W7 / PD5.** Setup and Users & Settings take plain titles. A moved KPI target is still
  stated, now in Setup's purpose line.
- **W8.** The scoreboard subtitle is "Every brand measured the same way, on the same outlets and
  facings."; the methodology moved into a "How the scoreboard is measured" info popover.
- **Found while checking:** the POSM tab's headline lower-cased the acronym ("Pepsi posm
  compliance"). The Performance headline now lower-cases only an ordinary first word.

### Phase 3 — card anatomy (18 Nov 2026)

Checked in the browser at 1280 px (Dashboard, Performance tabs) and headless across Insights,
Trends, Follow-up Audits, POS Explorer, Users, Setup, Competition, Watchlist and Custom reports,
plus POS Explorer at 390 px. `tsc`, `eslint`, `brand:check`, `npm test` (293) and `market:check`
pass.

- **C1 — KPI tile** (`KpiCard.tsx`, `TargetSpark.tsx`). The target is said once: "7.4 pts to
  the 95% target", "2.1 pts above the 90% target", "1 pt to the 85 target"; the separate
  "target 95%" label is gone, the gauge tick stays. The sparkline is a 1.5 px line with no area
  fill and a faint target (muted, 55% opacity). The basis line was left as it is: lightening
  it further would take muted text below the 4.5:1 contrast the brand requires.
- **C2 / PD3 — badges.** The portal `Card` badges only an exception (estimated, stale);
  "Measured" is said in "How to read this" ("Measured: counted by an auditor on the visit, not
  estimated."). The dashboard's two `ChartCard`s carry the same sentence. Insight cards badge
  "Estimated" and "Modelled" only. The `/kit` specimens are unchanged.
- **C6 — captions.** On a chart card the lead now opens "How to read this" instead of sitting
  between the title and the finding (central, in `Card.tsx`). Cards without a finding keep it.
- **C3 / PD2 — insight cards** (`InsightCard.tsx`). A finding with a money value leads with
  "≈83.0m IQD" and "at stake · 53,550 facing-days lost" beneath, with a "Modelled" badge whose
  title states the assumption; rival-shelf, outlet and listing findings keep their own unit.
  Only wins carry an arrow. "N outlets behind it" shows only when it differs from the count.
- **C4 / PD4 — stat tiles.**
  - Availability: all four gone.
  - Pricing: "Readings taken" gone; Above list, Below list and Worst variance stay.
  - Assortment: "SKUs in range" and "Outlets audited" gone; Widest and Narrowest SKU stay.
  - POSM: "Items checked" gone; the other three stay. Shelf keeps its brand tiles.
  - POS Explorer: "In this view" gone.
  - Insights: Competitive and Outlets behind them stay.
  - Trends: "Outlets audited" gone.
  - Users & Settings: no tiles.
  - Follow-up Audits, three tiles: Active requests; Outlets revisited ("of 236 outlets
    requested"); Results ("4 improved", "1 request worse · 2 still preliminary"), from new
    `improved` / `worsened` / `preliminary` counts in `summarise()`.
- **C5 — phone.** Stat tiles (`.vm-stat`) sit two to a row below 640 px with 16 px padding and
  a 28 px figure. POS Explorer's table now starts at 1,282 px instead of about 2,400.
- **C7 — names.** `GapBars` wraps a name instead of truncating it (Price position, Pricing,
  POSM). Setup's brand cards are three columns at most, with full names and owners. A scoreboard
  brand name breaks only between words ("Coca-Cola" on one line).
- **C8 — repeats.**
  - Insights: the section subtitle is gone.
  - Trends: the chart's sentence says what the two lines mean together ("On the same 400
    outlets the move stayed inside the noise, so part of the market's fall may be the sample
    changing rather than the market."), and the cycle count is derived.
  - Watchlist: the empty state's title is "Pin a figure to start".
  - Custom reports: one "New report" button, in the empty state while there are no reports.

### Phase 4 — charts (18 Nov 2026)

Checked with screenshots of each changed card at 1280 px. `tsc`, `eslint`, `brand:check`,
`npm test` (294, one new) and `market:check` pass.

- **PRD note.** The PRD lists "Availability by city — bar chart" and "by channel — grouped
  bars"; PD6 (approved with the mockups) makes both dot plots, as the PRD's "ranked horizontal
  bars" for SKUs already were. Market comparison stays a horizontal bar chart (PRD section E),
  so V1 does not touch it.
- **V1 / PD6.** Availability by governorate and by channel are `DotPlot`s. Channel rows put
  Pepsi (filled) against the rest of the category (hollow, joined by the gap). The tab's three
  dot plots share one scale from `rateScale()` (80–100% today); Pricing's "Compliance by
  governorate" uses it too (85–100%). `DotPlot` gained a second line per row (`meta`) and a
  name for the filled dot (`valueLabel`). Bars elsewhere keep a zero baseline.
- **V2.** Solved by V1: no legend off the card, every format labelled, and each format's
  watch eye back on its row.
- **V3.** "Where each SKU is failing" shows the empty rate per SKU × governorate
  (`gapRateAt`), with "23 of 158" beneath, on the neutral one-hue ramp. The finding now names
  the worst rate (Pepsi 500ml PET in Karbala, 25%) and says why Baghdad led the old count map.
  `gapAt` now returns 0, not null, where a SKU is listed but never found empty. The custom-report
  block of counts moved to the neutral ramp as well.
  - Correction to the plan's wording: the brand allows status colours on heat cells. The
    neutral ramp was kept because no threshold says what rate is "red".
- **V4.** Price position is drawn against the category average as a reference (`parLabel`),
  so it is not judged: rivals neutral, Pepsi in the client colour (`GapRow.color`).
- **V5.** `BubbleScatter` runs on round-number axes (`niceAxis`: 700–900 IQD, 0–50%). Each
  label takes the side of its bubble that covers the fewest bubbles, labels and axis
  (`placeLabels`).
- **V6.** `TrendChart` draws straight segments with a marker per month (hollow on the dashed
  core panel) and a solid, labelled "target 85" rule.
- **V7.** Paired chart cards on the Performance tabs and Competition size to their content
  (`items-start`).

### Phase 5 — tables and controls (18 Nov 2026)

Checked in the app at 1280 px and 390 px, with screenshots and measurements from a headless
run. `tsc`, `eslint`, `brand:check` (0 warnings), `npm test` (294) and `market:check` pass.

- **K1.** POS Explorer columns run Outlet · Score · Issues · Visit, then Governorate, Channel
  and the measures. At 1280 px the first seven columns fit and only Shelf, POSM and Revisit
  sit behind the sideways scroll; before, Issues did.
- **K2.** No plain browser `<select>` is left in the portal. The Score filter, the Follow-up
  filters, both dashboard measure pickers and the table facets in the drawers use the base-ui
  `Dropdown`. It gained `size="sm"` (36 px, for a picker in a card header) and
  `inlineLabel={false}` (the label sits outside the trigger, as "Score" does). The facets and
  the Follow-up filters put "All" first through a sentinel id.
- **K3.** The status badge never wraps. The result cell is the chip and one line,
  "49.6% → 87.5% · +37.9 pts on 39 of 41", whose phrases break as wholes. The detection floor
  moved to a note at the top of the row's expanded detail, where it can say what it means.
  Where the request's result differs from its total, the note says the result is read
  governorate by governorate (the shelf-share request reads Worsened on a +2.4-pt total).
  Per-outlet deltas use "pts".
- **K4.** Fixed in the brand `Tabs`, so every tab strip has it: the edge that hides tabs
  fades, with a chevron there that pages the strip along, and the selected tab is kept clear
  of the fade. The chevrons are pointer-only (`aria-hidden`, out of the tab order); the
  tablist's arrow keys already reach every tab. The fade is an alpha mask, marked
  `brand-check-ignore` because it paints no colour.
- **K5.** POS Explorer says what bold means in its footnote: below target in Avail. and POSM,
  never bold in Shelf share (no single-outlet target), and a dash where nothing was measured.

### Phase 6 — journey (18 Nov 2026)

Checked headless at 1280 px and 390 px, as admin and as a visitor, and with `?data=worst`,
`empty` and `one`. `tsc`, `eslint`, `brand:check`, `npm test` (301, seven new) and
`market:check` pass.

- **J1 / PD8.** The dashboard runs A coverage → B Market health → C What needs attention →
  Portfolio brand health → D Where it is happening → E Market comparison → Market health by
  governorate. The governorate cards now say they are the comparison's detail, and the copy
  that pointed "above" or "below" was corrected.
- **J2.** Below 640 px the header filters start folded into the "Showing … Edit filters"
  bar, so the headline is on the first screen. The fold is CSS, so the first paint is already
  folded. Edit filters opens all six, and Hide filters folds them again.
- **J3 / PD10.** Follow-up Audits leads with the outcome, from `outcomeHeadline()`: "All 3
  finished fixes held; shelf share is slipping in one of the 2 still running." A finished fix
  held when its result is Improved. Tested for the singular, none-held, nothing-finished and
  cancelled cases.
- **J4.** "Biggest risks" in the Monthly Report takes the Insights ranking: critical risks
  from `decide()` with single outlets folded in, then `topCards()` (one per rule first). The
  Karrada Supermarket card (2,160 facing-days) is gone; the five now match the Insights page.
  A test holds the report to that order.
- **J5 / PD11.** On a first visit, made unfiltered, the Watchlist starts with the dashboard
  measures that are off target (five on the demo data), tagged "Suggested" and removable with
  Stop watching. The offer is made once and is only used up when something was added, so an
  empty month leaves it for later. The day-one headline: "Your watchlist starts with 5 figures
  that are off target this cycle." The mockup's "we've started your watchlist" was reworded,
  because the portal never speaks as "we". The tag is one word so the table still fits at
  1280 px; "off target" is in its tooltip.
- **J6 / PD9.** The sidebar's "This month" box is gone, in both widths. As a visitor at
  1280 × 900 the Admin group is now on screen.
- **J7.** Every item outside a visitor's plan (Follow-up Audits, POS Explorer, Watchlist,
  Monthly Reports, Historical Trends, Audit Setup, Users & Settings) is muted with a padlock,
  in the rail and in the phone menu. It is still a link, to the page that says what the
  module holds. `NavItem.fullPlan` marks them, and `nav.test.ts` fails if a page's
  `LockedOverlay` and its nav item disagree.
- **Found, then fixed after the phase commit.** With `?data=empty` the Monthly Report printed
  "NaN" as its rate so far: on a cycle's first day no day has elapsed, and the report divided by
  zero (the bug predates this phase). The pace arithmetic now lives once, in `paceOf()`
  (`lib/market/index.ts`), with both day counts floored at one; the dashboard and the report
  both use it, and the unused module-level `coverage` object went with the sidebar box.
