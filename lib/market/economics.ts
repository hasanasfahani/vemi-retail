/* The portal's binding of the metric core (./core/economics.ts): the same
   functions, bound to the portal's market (./index.ts). The money model is
   derived once per market; these are its figures for the portal. */

import { marketContext as ctx } from "./index";
import * as core from "./core/economics";

export * from "./core/economics";

const model = core.economicsOf(ctx);

export const AVG_SHELF_PRICE_IQD = model.avgShelfPriceIqd;
export const IQD_PER_FACING_DAY: number | null = model.iqdPerFacingDay;
export const impactIsMonetary = model.isMonetary;
export const impactAssumption = model.assumption;
export const impactAssumptionShort = model.assumptionShort;
export const formatImpact = (facingDays: number): string => core.formatImpact(ctx, facingDays);
export const moneyOf = (facingDays: number): number | null => core.moneyOf(ctx, facingDays);
