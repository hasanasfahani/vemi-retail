/* The portal's binding of the metric core (./core/insightModel.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/insightModel";
import type { Insight } from "./core/insights";

export * from "./core/insightModel";

export const phenomenonOf = (insight: Insight): string => core.phenomenonOf(ctx, insight);
