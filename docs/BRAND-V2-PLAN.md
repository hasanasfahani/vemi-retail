# Brand v2.0 migration plan: website + client portals

Written 2 Dec 2026, after the owner approved the Brand24-style trial and brand guide v2.0.

- **Guide:** `vemi-web/Vemi Branding/BRAND.md` (v2.0). v1.0 is archived beside it as `BRAND-v1.0.md`, and its tokens in `tokens/v1.0/`.
- **Approved screens:** https://claude.ai/artifact/GMXyf5mnQX2iKmXn48FWfU. This is the visual target.
- **Mockup source:** `Vemi/ui-review/brand24-style/mock/` (`kit.css` and `kit.js` hold the reference values and chart drawing).
- **Status (3 Dec 2026):** the website and the public demo portal are on v2.0 on branch `brand-v2`, both waiting at their review stops (D10). The live site runs the 2 Dec hotfix (the 7 Oct site with sample names). The owner approved D1–D10 as recommended on 2 Dec 2026 ("approve all") and asked for the website first, with the trial-page notes: calmer section titles, the Iraq map in the proof section, the hub cities as a moving strip, and no real brands. Build log in §8.

---

## 0. The direction in one paragraph

Three things move to v2.0:

- the website (vemi-web);
- the retail client portal (platform `apps/portal`, plus the public demo portal in vemi-web);
- the research client portal (platform `apps/client` and `packages/report-views`).

What changes is the look:

- Inter everywhere.
- A Mist ground with Haze panels.
- Borderless white cards with a 24px radius.
- Pills for buttons, filters and tabs.
- Data blue as the first chart series.
- Monotone smooth lines that keep a dot on every month.
- Rings for single shares.

Nothing changes in what the screens say or do, apart from the layout items the owner approved on the trial page (§5, Phases 4 and 6). We change the tokens first, so most screens follow without markup changes. Then come the components, the charts, and the pages one at a time. Each step is checked, screenshotted and committed locally. Nothing is pushed.

---

## 1. What exists today

### vemi-web (branch `main`, clean, in sync with GitHub; Vercel deploys it)

**Tokens and fonts**

- Colour values all live in `brand/tokens.css` (353 lines). It has a `:root` block, a `[data-surface="portal"]` scope for the demo portal, and a dark set.
- Radius is set twice: in `tokens.css:340` and again, hard-coded, in `tailwind-v4.css:68-71`.
- Fonts load through `next/font/local` in `brand/fonts.ts`: Instrument Sans, IBM Plex Mono and IBM Plex Sans Arabic. There is no Inter file in this repo.

**Enforcement fights v2**

- `scripts/brand-check.mjs`:
  - `off-brand-font` is an **error on the word "Inter"**;
  - `portal-only-colour` warns on data blue and status colours outside the portal.
- `scripts/contrast-check.mjs` finds its blocks in `tokens.css` by their exact selector text, so restructuring that file breaks it.
- The `vemi-brand` skill and its references describe v1.0, and so does `CLAUDE.md`. Specifically: violet first series, border-first cards with radius 16, underline tabs, mono labels, and straight lines with no dots.

**Components (`components/vemi/`, styles in `vemi-components.css`)**

- Cards and KPI cards: 1px line, radius 16, mono labels and foot.
- Buttons and inputs: radius 10.
- Tabs: underline tabs.
- Segmented control: radius 10.
- Table headers: mono uppercase.

**Charts**

- Recharts draws `TrendChart`, `StackedBars` and `BubbleScatter`. The other chart pieces are custom SVG: 9 components in `components/market/charts/`, plus sparklines, ScoreRing and CoverageRing.
- Series colours come from `components/market/charts/theme.ts`.
- `TrendChart` is `type="linear"` on purpose: smoothing was rejected in PORTAL-UX-PLAN V6.

**Website**

- Sections live in `components/v2/`. No real brand names appear in the code.
- **The hero image `public/images/v2/vemi-performance-dashboard.webp` is a v1 portal screenshot showing "Baghdad Soft Drinks", "Pepsi · Iraq" and "Pepsi trails…".**
- The hero CTA opens the public demo portal at `/portal/performance`. Its data, `lib/data/market/market.json` and `lib/market/core/*`, names Pepsi and Coca-Cola, and `/kit` says "Coca-Cola".

**Usage counts that the token pass must cover**

| Pattern | Count |
|---|---|
| `font-mono` | 112 |
| `vm-label` | 61 |
| `border border-line` | 57 |
| `rounded-sm/md/lg/xl` | 122 |
| `bg-bg` | 48 |

The heaviest files are `CapabilityExplorer`, `EvidenceCard`, `CoverageMap`, `BeyondExplorer`, `PosDrawer`, `ReportsView`, `RequestFollowUp`, `InsightDrawer`, `ActionsView`, `Header` and `Sidebar`.

**Static images** that still show v1.0: `app/opengraph-image.png`, `twitter-image.png`, `apple-icon.png`, the Android icons and `app/icon.svg`.

### Platform (worktree `vemi-consumer-qa`, branch `platform/qa-launchers`, the integration branch, not pushed)

**Fonts and labels:** Inter is already loaded in every app (UI polish Phase 1). `--vm-font-mono` points at Inter. IBM Plex Mono survives only as `--vm-font-code`, for codes. Labels are 13px sentence case (polish decision D2).

**Tokens are duplicated**

- `apps/portal/brand/tokens.css` (357 lines) is the portal's own copy, with its own `components/vemi/`.
- `packages/ui/styles/tokens.css` (481 lines) is used by client, admin, ops and consumer.
- `packages/field-theme` is the native set for Field.
- Each file says "keep in sync with vemi-web".

**Surface scopes already exist:** `data-surface="portal"` for the retail portal and the research client, `"ops"` for Ops and Admin, and `"consumer"` for the consumer app.

**Retail portal charts**

- They mirror vemi-web: Recharts `TrendChart` (linear on purpose), sparklines with straight segments, and `Gauge`-based bars.
- There are no rings: `ShareDonut` became a composition bar ("avoid pies").

**Research results:** `packages/report-views` draws div bars (`Bars`), plus `Funnel`, `KpiTile` and `CompareView` tables. It has no chart library. Admin uses the same package.

**Tests**

- There are no screenshot or snapshot tests.
- Two end-to-end tests select by class (`.vm-rtable`, `.vm-ticket`).
- Ops component tests match `o-*` markup.
- The full suite was 2,982 passing after the polish merge.

**Uncommitted work:** 17 files of research-client-portal fixes, plus 3 untracked files (`docs/CLIENT-PORTAL-NEXT-PLAN.md` §1).

**Demo data:** the seeds name the pilot client's own brands (Pepsi 895 hits, Baghdad Soft Drinks 280). The pitch portal (`portal-seed.ts`) uses them too.

---

## 2. Decisions (approved 2 Dec 2026: all as recommended)

**D1 · Scope now: the website and both client portals.** Ops and Admin are internal and keep their current look until a later phase. The consumer app keeps its playful style, and Field (native) is unchanged. In the platform the v2 values go under `[data-surface="portal"]`, so Ops, Admin and consumer are untouched by construction. *Alternative:* move Ops and Admin now as well. That roughly doubles Phase 5 and adds nothing a client sees.

**D2 · The public demo portal in vemi-web gets the same changes as the platform portal.** The website links to it, so prospects see it. Its tokens and components are near-copies of the platform's, so each token and component diff is applied to both. Page-level polish goes first to the platform portal and is then ported. *Alternative:* retire the demo portal and point "Explore the dashboard" at the platform's pitch portal. That needs a public, sign-in-free deployment, which we don't have.

**D3 · One token file in the platform.** `apps/portal` stops carrying its own `brand/tokens.css` and imports `@vemi/ui/styles/tokens.css` like the research client does. The component kits stay separate for now, since they differ by about 200 lines. *Alternative:* edit both copies in step. That is cheaper today, but they drift again.

**D4 · Glows on the website: drop them.** *(Reversed 3 Dec 2026 by the owner: glows are back at the hero foot and under the closing band; D11 in `docs/BRAND-V2-REVIEW-PLAN.md`.)* They were in the approved mockup, but they go against your earlier "no gradients, no glows", and the Insight V pattern does the same job. If you agree, BRAND.md §10 is updated to drop them. *Alternative:* keep them as BRAND.md §10 allows (hero foot and closing band only, two per band).

**D5 · Sample names for anything a prospect can see** (the website, the public demo portal, `/kit`, decks). The second rival in the demo data is **Competitor Y**, and the demo's retail chains are **Chain A–E**, so the data names no real company:

- the client is **Sample Beverages**;
- its brands are **Brand A, Brand B, Brand C and Brand D**;
- the main competitor is **Competitor X**, the rest are **Others**;
- outlets get generic names ("Mini-market, Erbil").

The platform's own seeds and pitch portal keep the pilot's brands, because that pitch is made to the pilot. Rename them before showing the pitch to anyone else. *Alternative:* rename the platform seeds now too. That touches about 200 files and the QA catalog, so it is better as its own task.

**D6 · Phase 0 ships to the live site on its own.** The live hero shows Pepsi today. Phase 0 is small and goes live only when you say so. That needs a push of vemi-web `main`, because Vercel deploys from GitHub. Your standing rule is never to push, so this would be a one-off exception for Phase 0. *Alternative:* wait and ship it with the full website phase.

**D7 · Commit the uncommitted research-portal fixes before v2 starts.** They become their own commit on `platform/qa-launchers`, so v2 starts from a clean base and the fixes can be reviewed apart.

**D8 · Where the work happens.**

- **Platform:** a new worktree `Vemi/vemi-consumer-v2`, branch `platform/brand-v2`, cut from `platform/qa-launchers` after D7. It gets its own database copies (`vemi_v2_dev` and `vemi_v2_test`) and ports 3440–3445, like the UI polish.
- **vemi-web:** branch `brand-v2`, so `main` stays what is live. Phase 0 is the exception (D6) and lands on `main`.

**D9 · The research results page.** v2 Phase 6 builds the restyle plus the layout you approved on the trial page:

- the summary strip with the aided-awareness ring;
- unmeasured KPIs shown as chips;
- one chart per question type.

`CLIENT-PORTAL-NEXT-PLAN` keeps request-a-study, the compare upgrades and the report. I'll mark the overlap in that plan.

**D10 · Pace.** Slices go one after another, each checked and committed. I stop for your review:

- after Phase 1 + 2, when every screen has shifted at once;
- after Phase 4 (website);
- after Phase 5 (retail portal);
- after Phase 6 (research portal).

Each review comes with a before/after page like the trial. Between those stops I continue without waiting.

### Already decided on the trial page (recorded so nobody reverts them)

**Curves:** smooth lines overturn PORTAL-UX-PLAN V6 and `TrendChart`'s "linear on purpose". They stay honest because:

- the curves are monotone (no overshoot, no invented peaks);
- every monthly point keeps its dot;
- the target stays a thin labelled rule in Slate, so it can't be confused with the dashed violet core-panel line, which was V6's other worry.

**Website colours:** the website now uses status colours and data blue like the portal (the approved product cards show Average, Needs attention and Critical pills). This retires the website's violet band ramp (BRAND-REFRESH D1). `portal-only-colour` goes away.

**Rings:** rings for a single share (coverage, aided awareness, a yes/no question). Shares of several parts stay bars, so "avoid pies" still holds.

**Labels:** they stay 13px sentence case (UI polish D2). Small caps appear only inside summary strips, as on the approved screens.

**Unchanged:** Vemi violet, the logo, the status rules from PORTAL-NEUTRAL (word and glyph with the colour, never a chart series), the voice, and Arabic in IBM Plex Sans Arabic with no tracking.

---

## 3. Guardrails for every phase

**Single sources**

- Colour, font, radius and shadow values live only in the token files: vemi-web `brand/`, and the platform `packages/ui/styles/tokens.css`.
- The checker gets a new `real-brand` rule. It fails the website and public demo paths on "Pepsi", "Coca-Cola", "7UP", "Mirinda", "Mountain Dew" and "Baghdad Soft".

**Content stays as it is**

- Every chart keeps its takeaway sentence, base, "Data through" and "How to read this".
- One primary button per view.
- One alert chip per view on the website.

**Accessibility**

- Pairings follow BRAND.md §3. Violet on Haze is for large text only; Slate is never used on Haze for small text; Slate 300 is never text.
- Focus ring on every control.
- The city marquee stops for reduced motion.
- Arabic pages mirror correctly. Pills, segmented controls and sliders get an RTL check on the research portal.

**Print stays v1.0:** the report print styles are pinned to white and Paper so the token change can't reach them (BRAND.md §12, point 3).

**Verification for every slice**

- vemi-web: `tsc` → `eslint` → `vitest` → `next build` → `brand:check`.
- Platform: `pnpm typecheck` → `lint` → `test`.
- Then screenshots at 1440, 1280, 768 and 375.
- Commit locally. Never push. Staging redeploys only when you ask.

---

## 4. How the migration works technically

**Stage A · Values, not names.** Token names stay. Their values change to v2, so most of the ~400 class usages above restyle without touching markup:

| Token (both codebases) | v1 value | v2 value |
|---|---|---|
| `--vm-bg` (site) / neutral ground (portal) | Paper `#F5F4EF` / `#F5F6F8` | Mist `#F4F4FA` |
| `--vm-line` | `#E2E0D8` | `#E6E5F0` |
| `--vm-chart-1` (site) | Violet | Data Blue `#3B6FF0` |
| `--vm-data-1` (portal) | `#2F6BD8` | `#3B6FF0` |
| `--vm-radius-sm / md / lg / xl` | 6 / 10 / 16 / 24 | 14 / 14 / 24 / 30 (6 and 10 are retired in v2) |
| `--vm-font-sans` (vemi-web) | Instrument Sans | Inter (woff2 copied from `apps/portal/brand/fonts/`, OFL) |
| `--vm-font-mono` (vemi-web) | IBM Plex Mono | Inter, as in the platform; new `--vm-font-code` keeps Plex Mono for codes |

**New tokens:** `--vm-panel` (Haze), `--vm-panel-2`, `--vm-track`, `--vm-text-body` (Ink 70), `--vm-chart-3` (Slate 300), `--vm-shadow-pill`, `--vm-shadow-chip`, `--vm-shadow-float` and `--vm-focus-halo`.

**Stage B · Components.** Cards lose their border. Buttons, filters, tabs and segmented controls become pills, and inputs get the halo. Each of the three kits is changed in turn: vemi-web `components/vemi`, platform `apps/portal/components/vemi`, and `packages/ui/src/vemi` plus `report-views`.

**Stage C · Pages.** Each page gets a pass for the things tokens can't do: section layouts, floating cards, the summary strip, the sidebar's white pill, and the period filter filled Ink.

**Stage D · Lock-in.** The checker rules and the skill describe v2, old names are removed, and a final screenshot pass runs.

---

## 5. Phases

Relative size: S (a short session), M (one to two sessions), L (several sessions, one commit per page).

### Phase 0 · No real brands on the public website (vemi-web `main`) · S

- Rename the public demo portal's data to the D5 sample names: `lib/data/market/market.json` and `lib/market/core/*`. Copy reads "Competitor X holds 59.4% of the shelf where Brand A is out".
- Fix `/kit` ("Coca-Cola").
- Update the tests and fixtures that assert the old names in the same commit.
- Re-capture the hero image `vemi-performance-dashboard.webp` from the renamed demo portal. It keeps the v1 look until Phase 4.
- Add the `real-brand` check for the site and demo paths.
- **Done when:** a search of the site, the demo portal and the images finds no real brand; the suite and `brand:check` pass; it is committed. It goes live only on your OK (D6).

### Phase 1 · Foundation: tokens, fonts, checker, skill · M

**vemi-web**

- Change `brand/tokens.css` values and add the new tokens (Stage A).
- Put the radius in one place: `tailwind-v4.css` reads the token.
- Switch `brand/fonts.ts` to Inter.
- Update `brandHex` (theme colour).
- Set the dark-set equivalents.

**vemi-web checker**

- `off-brand-font` bans Instrument Sans instead of Inter.
- `portal-only-colour` is removed.
- `contrast-check.mjs` gets the Haze and Mist pairs and a sturdier way to find token blocks.
- Add the `real-brand` rule (if not already done in Phase 0).

**vemi-web skill and notes:** rewrite the `vemi-brand` skill (`SKILL.md`, `references/charts.md`, `tokens.md`, `components.md`) and `CLAUDE.md` to v2.0. Mark BRAND-REFRESH D1, D2 and D7 and PORTAL-UX-PLAN V6 as superseded, with a pointer here.

**Platform**

- One token file (D3).
- v2 values under `[data-surface="portal"]`; `:root` stays for Ops, Admin and consumer (D1).
- `--vm-data-1` becomes `#3B6FF0`.

**Brand kit:** copy the Inter woff2 files and their OFL licence into `Vemi Branding/vemi-brand-kit/fonts/` (BRAND.md §12, point 4).

**Done when:** every page shows the new ground, font and radii; the checks pass; and the before/after shots are taken.

### Phase 2 · Components · L

**In all three kits**

- Card, KpiCard and ChartCard: no border, radius 24; the foot divider stays as Line.
- Buttons: 42, 34 and 60 px pills, plus soft and white variants.
- Inputs: radius 14 and the focus halo. Sign-in inputs are 52 px.
- Select and Dropdown:
  - white pills on the ground;
  - Haze pills inside cards;
  - the period filter filled Ink.
- **Tabs become pill segmented controls.** The component API stays, so Performance, Competition, Insights and Trends change without edits.
- Badges: Measured is a white pill with a green dot; Modelled and Estimated are dashed pills; status pills keep their word and glyph.
- Table headers: sentence case, not mono uppercase.
- Toast, Dialog, Drawer and Skeleton: new radii.

**New pieces**

- Icon chip (34 px Violet 100 circle) for section titles.
- Summary strip.
- Floating card and chip (website only).

**Portal shell:**

- sidebar with a white-pill active item, a violet icon and no border;
- top bar with an Ink client mark, the Measured pill, round icon buttons and a Violet 100 avatar.

**Done when:** `/kit` (vemi-web) shows every piece in v2, and the portal and client screens are reviewed with Phase 1 (**stop for review, D10**).

### Phase 3 · Charts · M

- `charts/theme.ts`: Data Blue → Ink → Slate 300 on the website too. Violet only for one dashed comparison series.
- `TrendChart`:
  - `type="monotone"`, with dots on every point up to 12;
  - a gradient area under the main series only;
  - an end dot with a halo;
  - the target as a dashed Slate rule with a white pill label;
  - an optional flag marker (one per chart);
  - the legend under the chart in coloured text;
  - a white tooltip card.
- Sparkline and TargetSpark: monotone, gradient, end dot, dashed target.
- Bar: 10 px, rounded, Ink target tick.
- **New Ring** (single share). ScoreRing and CoverageRing use it.
- **New in `report-views`:**
  - a ring for yes/no;
  - one segmented bar for a single choice;
  - round-topped columns for 1–5 scales;
  - stat tiles plus a range bar for numeric answers.
- **Done when:** every chart type appears on the kit pages in v2, and the chart tests pass.

### Phase 4 · Website, section by section (vemi-web `brand-v2`) · L

One commit per section, following the approved mockup.

**Mocked on the trial page:**

- **Nav:** pills.
- **Hero:**
  - 76 px, last line violet;
  - CTA row between two proof points;
  - a marquee of the 16 hub cities.
- **Product visual:** floating cards built from live components with D5 sample data. This replaces the hero webp.
- **Visibility gap:** Haze panel; eyebrow and two-line title across the full width; check-circle bullets; floating cards.
- **What we measure:** same panel pattern.
- **Proof:** four stat tiles plus the Iraq coverage map card (`CoverageMap` restyled).
- **Closing band:** two-line headline with a violet last line, and two pills.

**Not mocked, so they get the same rules:** InsightToAction, Trust, Beyond (the Ink band stays dark, with v2 type and pills), RequestSection (the quote form) and the footer. Their before/after goes on the review page at the end of the phase.

**Also:** re-render the OG and Twitter images and `apple-icon`. The glows depend on D4.

**Done when:** **stop for review** (D10).

### Phase 5 · Retail client portal, page by page (platform `brand-v2`, then ported to the vemi-web demo per D2) · L

One commit per page:

1. Shell and filter row.
2. Executive Dashboard: coverage ring and segmented bar, KPI tiles, findings.
3. Performance (5 tabs).
4. Competition.
5. Insights and the finding drawer.
6. POS Explorer: table, map, outlet drawer, photos.
7. Follow-up audits.
8. Watchlist.
9. Monthly reports and the on-screen report view.
10. Historical Trends.
11. Custom reports.
12. Audit Setup.
13. Users & Settings.
14. Sign-in, invite and reset.
15. Error and empty states.

Print stays v1 (§3).

**Done when:** **stop for review** with a before/after page by journey (D10).

### Phase 6 · Research client portal (platform `brand-v2`) · M

1. Sign-in and invite: split panel, Haze side with floating sample card.
2. Studies list.
3. Results:
   - meta chips and pill actions;
   - Haze pill filters;
   - the summary strip with the aided-awareness ring;
   - unmeasured KPIs as chips;
   - one chart per question type.
4. Compare audiences: v2 tables.
5. Report on screen. Print and PDF stay v1.

Admin's results preview uses the same `report-views`, so it changes with them. That is intended: Admin sees what the client sees.

**Done when:** an Arabic/RTL pass is complete, then **stop for review** (D10).

### Phase 7 · Lock-in and QA · M

- Remove the old token names that are no longer used. `brand:check` rules become errors.
- Re-capture the journeys with the `ui-review/journeys` template (website, retail portal, research portal) for a final before/after page.
- Contrast check, reduced-motion check, the full suite and the end-to-end tests. Class names `.vm-rtable` and `.vm-ticket` are kept.
- Merge `platform/brand-v2` into `platform/qa-launchers` and vemi-web `brand-v2` into `main`, on your OK. Redeploy staging and the site only when you ask.

---

## 6. Deferred on purpose (MVP rule)

- Ops and Admin on v2 (D1). Their tokens are untouched until then.
- The consumer app (keeps its playful style) and Field (`field-theme`, native).
- Print and PDF reports (they keep Paper).
- Dark mode.
- One shared component kit across vemi-web and the platform. The kits stay separate, and diffs are applied to each.
- Renaming the pilot brands in the platform seeds, the pitch portal and the QA catalog (D5), and re-shooting the 52-slide user guide deck.
- Redrawing the v1.0 brand canvas, the design-system artifact and `Vemi Brand Guide.pdf` in v2.0 (BRAND.md §12, point 2).
- A client brand colour for "your portfolio".

---

## 7. Risks and how they're handled

| Risk | Handling |
|---|---|
| Tokens change every screen at once and leave pages half-styled (new ground, old borders) | Phases 1 and 2 are reviewed together. Nothing goes to staging between them. |
| Two portals drift apart (D2) | Each token or component diff lands in the platform first and is ported the same day. A checklist row per diff is kept in §8 below. |
| `contrast-check.mjs` breaks when `tokens.css` is restructured | Phase 1 updates the script in the same commit as the tokens. |
| Monotone curves read as data between months | Dots on every point, no fill under comparison lines, and monotone only (never spline). The tooltip names the month. |
| The token change reaches print | Print styles are pinned to white and Paper before Phase 1 lands, and checked with a print preview. |
| RTL breaks pills and segmented controls in Arabic | Logical CSS properties only, plus an Arabic pass in Phase 6 (and on the portal sign-in). |
| The staging worker runs from `vemi-consumer-qa` | v2 lives in its own worktree until the Phase 7 merge, so staging is unaffected. |

---

## 8. Build log

Each slice adds a line here: commit, what changed, and the screens checked.

- **Phase 0 · main** (2 Dec): the demo data builder and every code mention use the sample names (Sample Beverages; Brand A–D; Competitor X and Y; Chain A–E). The regenerated data is identical apart from the names (checked by diffing it against the old data with the same renames applied), and `market:check` passes. The hero image was re-captured from the renamed demo portal at 1440 px. The `real-brand` rule in `brand:check` scans the code, `lib/data`, `scripts` and `public` text files. tsc, eslint (3 old warnings in scripts), 303 tests, `next build` and `brand:check` pass. Not pushed: going live waits for your OK (D6). The shelf photos in `public/images/v2` show incidental packaging in real stores; they are not screenshots and were left as they are.
- **Phase 1 (vemi-web) + website parts of Phases 2–3 + Phase 4 · `brand-v2`** (2 Dec, owner: "approve all and follow my feedback regarding the main website"):
  - Tokens: Mist ground, Line `#E6E5F0`, Ink 70 body, Haze panels, Track, Violet 50, pill/chip/float shadows, the focus halo; Data Blue first series, Slate 300 others; the website's marks, gauges, deltas and heat now use the status colours (violet band ramp retired); radius 14/14/24/30 read from the tokens by Tailwind; Inter loaded (`--vm-font-mono` points at Inter, `--vm-font-code` keeps Plex Mono); Instrument Sans files removed. Status colours kept at the platform's validated values: the v2.0 draft's orange `#EC835A` is 2.6:1 on white, so BRAND.md §3 was corrected. White text on the series blue is 4.45:1, so heat step 3 stays `#2F6BD8`.
  - Kit: pill buttons (42/34/60, primary, secondary white with pill shadow, soft), pill icon buttons, borderless cards and KPI cards (700 figures), Measured badge white with a green dot, status band chips everywhere, input focus halo, 13px sentence-case labels, `vm-caps`, `vm-eyebrow`, `vm-panel`, `vm-floatcard`, `vm-chipfloat`, `vm-check`, `vm-iconchip`. New: `Ring`, `lib/chart/monotone.ts` (tested: passes through every point, never leaves the data's range), the website's `AreaTrend` and `Spark`.
  - Checker: `off-brand-font` bans Instrument Sans (Inter allowed), `portal-only-colour` removed, `mono-voice` warns on Plex Mono outside codes; `contrast-check` gains 11 Mist/Haze/status pairs (59 in all).
  - Website, following the approved mockup and the owner's notes: pill nav; centred hero (76px, violet last line, CTA between "Photo evidence on every visit" and "1,000+ outlets · 19 governorates"); **the 16 hubs as a moving strip** (`HubStrip`, pauses on hover, stops for reduced motion); **the product as `ProductShowcase`** (markup with sample data, scaled as a whole) instead of the hero screenshot; **calmer section titles** (`SectionHead`: eyebrow, then the title across the width with its second part on its own violet line); visibility gap and What we measure as Haze panels with check-circle bullets and floating cards (the eight capabilities stay live tabs); Insight to action, Trust, the Ink band, the quote form and the footer on the same rules; **proof as four Haze tiles beside the Iraq coverage map**; the close centred on Mist with two pills. No glows (D4). Sample names only.
  - The demo portal shares the tokens, so it already shows Inter, pills, sentence-case labels and the new radii; its layout pass is Phase 5.
  - Checked: tsc, eslint (3 old warnings in scripts), 306 tests, `next build`, `brand:check` 0/0, contrast 59/59; screenshots at 1440, 1280, 1024, 768 and 375, no horizontal overflow, no console errors.
  - Not done in this slice: OG/Twitter/apple icons re-render, `/kit` page pass, the old `Sparkline` (portal) still straight, skill `reference/` files carry a v2 note rather than a rewrite (Phase 7). Platform Phase 1 (D3 one token file, D7 commit of the research fixes) not started.
- **Phase 5 · demo portal · `brand-v2`** (3 Dec, owner: "continue with the demo portal phase 5"). Done on the vemi-web demo first because the owner asked for it; the platform's retail portal now takes the same diffs (D2 order reversed for this phase). Eight commits, `933b5f1` → `e81b4e8`:
  1. Shell and frame tokens (`933b5f1`): the portal scope drops the cool-grey frame (N3) and inherits Mist, Ink, Slate, Line and Violet 100 from `:root`; Competitor = Ink, Others = `#8A889E` (3.4:1; the guide's Slate 300 is 2.5:1, under the 3:1 the portal contrast check holds a series to); rail on the ground with a white-pill active item; top bar with the Ink client mark, Measured pill, white round bell, Violet 100 avatar; filters as white pills, the period filled Ink, Haze pills in cards; page titles 40/700; `SectionHead` icon chips. Contrast pairs: "muted on tint" replaced by Ink on Violet 100, plus body text and Ink on Haze (61 in all).
  2. Shared parts (`5f4ba3e`): tabs and segmented controls as pill wells; borderless cards, tooltips, toasts, drawers; sentence-case table headers and labels (30 mono capital labels converted); 10px gauges and bars on Track; Track-circle info buttons; `TrendChart` monotone with a dot per month, a fade under the main series, end halo, dashed Slate target with a pill label, "!" flag; sparklines to match; `ScoreRing` and `CoverageRing` as rings (`Ring` gains `edge` for the yellow mark).
  3. Executive Dashboard (`5c70670`): coverage card (ring, quarter segments, rates); KPI tiles; findings with priority pills and soft "Open analysis"; borderless brand and governorate cards; 18px gaps. `Button` gains `soft` and `lg`.
  4. Performance and Competition (`b9933d9`). 5. Insights, POS Explorer, Follow-up audits and their drawers (`08bdc0f`). 6. Watchlist, Monthly report, Trends (approved mockup: Haze method note, violet dashed core panel), Custom reports (`9a80e46`). 7. Setup, Users, the access form (sign-in treatment, 52px fields), locked and empty states (`aa466ff`). 8. Phone fixes from the four-width check (`e81b4e8`): table scrollers are `relative` (screen-reader labels widened Trends by 176px at 375); card legends wrap.
  - Kept against the mockup: status pills keep their glyph (word + glyph rule); legend names stay Ink (data blue text is 4.2:1); the Measured pill reads the demo's "As of 21 Sep 2026" and hides before the first audit day.
  - Checked: tsc, eslint (3 old warnings), 306 tests, `market:check`, `next build`, `brand:check` 0/0, contrast 61/61; every page at 1440, 1280, 768 and 375 with no horizontal overflow and no console errors; drawers, access form, locked and empty states looked at.
  - Review page (D10 stop): https://claude.ai/artifact/X4JKetTrZSmJbW9ydFy8yL (files in `Vemi/ui-review/portal-v2/`).
  - Not done: the platform retail portal (Phase 5 there, after its Phase 1), the research portal (Phase 6), `/kit` and share images, a print check of the monthly report.
