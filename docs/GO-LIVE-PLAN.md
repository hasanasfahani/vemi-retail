# Go-live plan: website and demo portal on brand v2.0

Written 3 Dec 2026, after the owner approved round two (16 of 17 sections; the Executive Dashboard has no verdict yet) and asked to plan the go-live.

**Status:** approved as recommended on 3 Dec (G1 preview first, G2 share images first). Steps 1–3 are done (log in §5); waiting for the owner's walk of the preview and G3–G5. Nothing is pushed and the live site is unchanged.

---

## 1. Where things stand

| | Commit | Notes |
|---|---|---|
| Live today (vemiresearch.com, www, vemi-retail.vercel.app) | `7b633a3` | The 7 Oct site with sample names. Deployment `vemi-retail-4urnpxr80`, promoted 2 Dec. Branch `hotfix/no-real-brands`, local only. |
| GitHub `main` | `9ef6ff9` | Phase 0 (no real brands). It also carries the 20 Nov dashboard and portal UX work that was rolled back. |
| `brand-v2` (to release) | `0c87c49` | `main` plus 23 commits: the website and demo portal in v2.0 and both review rounds. `main` is an ancestor, so the merge is a fast-forward with no conflicts. |

**Vercel:** production branch `main`. Auto-assignment of the domains is **on**, because the rollback ended on 2 Dec. A push of `main` therefore builds and goes live by itself, with no promote step.

**What the release changes for a visitor:**
- The whole website in v2.0: Inter, Haze panels, the moving cities, the glows, the gap card in motion, the quote scope cards.
- The demo portal: the v2.0 frame plus the dashboard and portal UX work from 14–20 Nov, which has never been live.
- Nothing about data, forms or settings:
  - The API routes are unchanged since the live version.
  - The quote and access forms send the same fields.
  - The code reads the same Vercel settings (Airtable token, base, tables, the admin key); the actions table setting that isn't set has a built-in default, as it does today.
  - Saved browser data uses the same keys, plus one dev-only key.

**The one known risk:** on 20 Nov the owner rolled back a release of this portal work because "something was broken". The fault was never identified. The 23 Nov session could not reproduce it on a production build or with old saved data. Since then every portal page has been rebuilt and approved over two review rounds. The plan below is built to catch it if it is still there: a preview on Vercel first, checks within minutes of going live, and a rollback that takes seconds.

---

## 2. Decisions for the owner

**G1 · A preview on Vercel first (recommended).** I upload `brand-v2` to Vercel as a preview, not a production build, without pushing anything to GitHub. You open it on your laptop and your phone before anything goes live. The 20 Nov fault showed only on Vercel, so this is the one place it could show again. Cost: one extra build on the free plan. *Alternative:* go straight to production and rely on the rollback.

**G2 · Share images in v2.0 first (recommended).** The link previews (WhatsApp, LinkedIn, iMessage) and the phone home-screen icon still show the v1.0 look: `opengraph-image.png`, `twitter-image.png` and `apple-icon.png`. Re-drawing them is one short slice and would go out in the same release. *Alternative:* release now and update them later.

**G3 · The Executive Dashboard verdict.** It was the one section without a verdict in round two. Approve it, or say what to change, before release.

**G4 · When.** At a time you can look at the live site in the ten minutes after it goes live. A push is live about two minutes after it starts.

**G5 · One real test request.** After go-live, one quote request from the live site confirms the lead still reaches Airtable. You can send it, or I send one marked "TEST · go-live check" with your OK, and you delete the row afterwards.

---

## 3. Steps

**Step 1 · Final local checks (me).**
- On `brand-v2`: `tsc`, `eslint`, the full test suite, `market:check`, `next build`, `brand:check` (63 contrast pairs).
- The real-brand scan of every page and script of the production build.
- Every portal page at 1440, 1280, 768 and 375, with drawers and empty data.
- **The old-saved-data test:** fill a browser's storage from the live site (pin watches, raise a follow-up, build a report, change a target, collapse the sidebar), then open the new build with that data. This is the check the 23 Nov session ran.

**Step 2 · Share images (me; if G2).** Re-draw the three images in v2.0 with sample names, then commit.

**Step 3 · Preview on Vercel (me, then you; if G1).**
- `vercel deploy` of `brand-v2` as a preview. No GitHub push, and nothing changes on the live site.
- I run the same scans against the preview: every page answers, no real brand, no console errors.
- You open the preview link on laptop and phone while signed in to Vercel, and walk the website and the portal.

**Step 4 · Release (on your word).**
- `git merge --ff-only brand-v2` on `main`, then `git push origin main`.
- Vercel builds `main` as Production and moves vemiresearch.com, www and vemi-retail.vercel.app to it.
- This also pushes the 23 commits and the docs to GitHub.

**Step 5 · Checks within ten minutes (me, then you).**
- `vercel inspect https://www.vemiresearch.com` names the new deployment.
- **Website:** answers and shows no real brand, in its HTML and its scripts. The glows, the moving cities and the gap card are there.
- **Portal:**
  - All 23 pages answer, with no console errors.
  - The access gate sends a visitor to the form, and the admin key link still unlocks.
  - The sample-data strip and Request a quote work.
- The test request from G5.
- You look on your phone and laptop.

**Step 6 · Rollback, if anything is wrong.**
- One command, about ten seconds: promote the hotfix deployment `vemi-retail-4urnpxr80` back to the domains (`vercel promote`, or Instant Rollback in the dashboard).
- After a rollback, Vercel stops moving the domains on push again until the next promote, as it did after 20 Nov.
- We then look for the fault on a preview, without the live site at stake.

**Step 7 · After a good release (me).**
- Record the release in `BRAND-V2-PLAN.md` and the memory notes.
- Delete the local worktree; keep `hotfix/no-real-brands` as a record.
- Remove the now-unused launch entry.
- Then the platform's retail and research portals take this look (Phases 5 and 6).

---

## 4. Not in this release

- The platform portals (staging on Vercel): untouched.
- `/kit`: it ships as it is (it is not linked from the site).
- Analytics or error monitoring: the site has none today. A free error monitor (for example Vercel's built-in logs or a small Sentry setup) would make a fault like 20 Nov's visible next time. That is a separate decision.

---

## 5. Log

**3 Dec · approved as recommended** (G1 preview first, G2 share images first). G3, G4 and G5 stay open until the owner has walked the preview.

**Step 2 · Share images** — `opengraph-image.png` and `twitter-image.png` re-drawn in v2.0 with sample names (`1fb3036`). `apple-icon.png` unchanged: the V mark is already the v2.0 mark.

**Step 1 · Final local checks** — `tsc`, `eslint`, the tests, `market:check`, `next build` and `brand:check` (63 pairs) pass. Production build: 22 routes answer, 58 scripts and styles, 0 real-brand hits.

**Step 1 · The old-saved-data test** — the live version (`7b633a3`) was run locally with no Airtable settings, and every non-GET API call was blocked in the browser. As a visitor it:
- watched 4 metrics (two on the dashboard, one on competition, one on performance);
- raised a follow-up audit;
- built a report with two blocks;
- raised the availability target to 99;
- switched off a notification;
- collapsed the sidebar.

The 7 saved keys were then loaded into the new build. Every portal page and every tab was opened at 1440 and 375: 0 errors, 0 overflow. All the old data shows: the 4 watches, the follow-up in the queue, the report and its blocks, target 99, the switch off, the sidebar collapsed. No key is lost or rewritten; the new build adds one key (`vemi.watchlist.suggested.v1`).

**Step 3 · Preview on Vercel** — `vercel deploy` (preview) from a clean copy. No GitHub push; the domains stay on `vemi-retail-4urnpxr80`.

**The fault behind the 20 Nov rollback, found and fixed.** A new check opens every overlay and makes real clicks inside it. On the preview, the **access form** failed: its backdrop was painted over the form. The backdrop closes the form when pressed, so the first click on any field or on Open the dashboard closed it, and no visitor could get into the dashboard with a mouse or a tap. Keyboard and automated checks that set the access session directly never saw it.
- **Cause:** the rule `.vm-dialog-wrap > .vm-scrim { z-index: 0 }` was dropped on 15 Nov in `d6b6775` (Dashboard controls on base-ui). The live version still has it. GitHub `main` (`9ef6ff9`) does not.
- **Fix:** rule restored with a comment (`ea0bc34`).
- **Proof:** the overlay check fails on the old preview and passes on the new one.

**Second preview** `vemi-retail-61v9m0kfb` (`ea0bc34`), all checks:
- **Scan through `vercel curl`:** 16 pages answer and the share images serve; 63 scripts and styles, 0 real-brand hits. `/v2` answers 308 to `/` by design. `/api/monitors` and `/api/actions` answer 503 "not configured", because the Airtable settings and the admin key are set for Production only.
- **Website in a browser at 1440 and 375:** 0 errors, 0 overflow; glows, gap stripes and the new share image present.
- **The old-saved-data crawl, on Vercel:** 0 problems at both widths.
- **Overlays, 19 of 19 pass:**
  - the access form, filled and sent through to `/portal`;
  - the portal quote dialog;
  - filter lists and notifications;
  - the insight, follow-up and outlet drawers;
  - the invite dialog and the report block picker;
  - the phone menu.

**On the preview, by design:** forms finish for the visitor but store nothing, and the admin key link is refused (no settings there). Both are checked on live in Step 5.

**Housekeeping:** `vercel curl` uses the project's "Protection Bypass for Automation" secret, which the CLI created on 2 Dec for the hotfix checks. It can be revoked in Vercel → Settings → Deployment Protection once the release is done.
