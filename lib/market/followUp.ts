/* The portal's binding of the follow-up engine (./core/followUp.ts):
   the same functions, bound to the portal's market (./index.ts), plus
   the browser storage for the requests a client raises.

   ============================================================
   STORAGE.

   Seeded requests come from the payload, so the page opens with work
   already in flight; anything the client raises is added in this
   browser. One key, one shape, a version so a change clears a stale
   board rather than crashing on it.
   ============================================================ */

import { governorateName, marketContext as ctx } from "./index";
import * as core from "./core/followUp";
import type { FollowUpRequest } from "./core/followUp";
import type { IssueKpi } from "./core/issues";

export * from "./core/followUp";

export const cycleLabel = (id: string): string => core.cycleLabel(ctx, id);
export const futureCycles = (after: string): string[] => core.futureCycles(ctx, after);
export const governorateOfLabel = governorateName;
export const seededRequests = (): FollowUpRequest[] => core.seededRequests(ctx);

const KEY = "vemi.followups.v1";
type Store = { version: 1; requests: FollowUpRequest[] };

export function loadRequests(): FollowUpRequest[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Store;
    if (parsed.version !== 1 || !Array.isArray(parsed.requests)) return null;
    return parsed.requests;
  } catch {
    return null;
  }
}

export function saveRequests(requests: FollowUpRequest[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ version: 1, requests } satisfies Store));
  } catch {
    /* Blocked storage: the queue still works for this session. */
  }
}

export function clearRequests(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}

/* A request raised from the Performance page. The outlets are whatever
   the active filter selected, which is what makes §4 true: narrow to
   one SKU and the request carries only the outlets with a gap on that
   SKU. */
export function createRequest(input: {
  kpi: IssueKpi;
  originMonth: string;
  cycle: string;
  posIds: string[];
  issueIds: string[];
}): FollowUpRequest {
  return {
    id: `req-${input.kpi}-${input.cycle}-${Date.now().toString(36)}`,
    kpi: input.kpi,
    brandId: ctx.clientBrand.id,
    originMonth: input.originMonth,
    cycle: input.cycle,
    createdAt: new Date().toISOString().slice(0, 10),
    posIds: [...new Set(input.posIds)],
    issueIds: input.issueIds,
  };
}
