/* The portal's binding of the metric core (./core/pos.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/pos";
import type { Pos } from "./types";

export * from "./core/pos";

export const recommendationsFor = (row: core.PosRow): string[] => core.recommendationsFor(ctx, row);
/* A FUNCTION, not a constant: the targets are read when the drawer opens. */
export const kpiTargetsForDrawer = () => core.kpiTargetsForDrawer(ctx);
export const locationOf = (outlet: Pos): string => core.locationOf(ctx, outlet);
