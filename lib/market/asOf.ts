/* The portal's binding of the metric core (./core/asOf.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { contract, marketContext as ctx } from "./index";
import * as core from "./core/asOf";

/** "Aug 2026" */
export const monthShort = (id: string): string => core.monthShort(ctx, id);
/** "2026-09-13" → "13 Sep" */
export const dayMonth = (date: string): string => core.dayMonth(ctx, date);
export const priorMonthId = (id: string): string | null => core.priorMonthId(ctx, id);
/** "vs Aug 2026" for the month before `id`. */
export const vsPrior = (id: string = contract.currentMonth): string => core.vsPrior(ctx, id);
/** "Data through 21 Sep 2026" while a cycle is open; "Aug 2026 cycle" once closed. */
export const asOf = (id: string = contract.currentMonth): string => core.asOf(ctx, id);
