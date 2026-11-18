/* The rail's padlocks and the pages' locks are two lists of the same
   thing. A page that wraps itself in LockedOverlay without its nav item
   saying fullPlan sends a prospect into "Not in your plan" with no
   warning, which is the fault the padlock fixed
   (docs/PORTAL-UX-PLAN.md J7); the reverse padlocks a page they can
   open. */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REACHABLE } from "./nav";

const pageSource = (href: string) =>
  readFileSync(join(process.cwd(), "app", ...href.split("/").filter(Boolean), "page.tsx"), "utf8");

describe("the navigation", () => {
  it("padlocks exactly the pages that lock themselves for a visitor", () => {
    for (const item of REACHABLE) {
      const locks = /<LockedOverlay\b(?![^>]*standalone=\{false\})/.test(pageSource(item.href));
      expect(Boolean(item.fullPlan), item.href).toBe(locks);
    }
  });
});
