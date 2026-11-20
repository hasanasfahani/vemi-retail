/* The portal's binding of the metric core (./core/filters.ts): the same
   functions, bound to the portal's market (./index.ts). Functions the
   core takes a context for are re-declared here with the signatures the
   pages use; local exports take precedence over the `export *`. */

import { marketContext as ctx } from "./index";
import * as core from "./core/filters";
import type { Filters } from "./core/filters";
import type { MonthData, Pos } from "./types";

export * from "./core/filters";

export const EMPTY_FILTERS: Filters = core.emptyFilters(ctx);
export const activeCount = (f: Filters): number => core.activeCount(ctx, f);
export const filtersFromParams = (params: URLSearchParams): Filters => core.filtersFromParams(ctx, params);
export const filtersToQuery = (f: Filters): string => core.filtersToQuery(ctx, f);
export const matchingPos = (f: Filters): Pos[] => core.matchingPos(ctx, f);
export const matchingSkus = (f: Filters): string[] => core.matchingSkus(ctx, f);
export const applyFilters = (f: Filters, data: MonthData) => core.applyFilters(ctx, f, data);
