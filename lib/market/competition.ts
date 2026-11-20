/* The portal's binding of the metric core (./core/competition.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/competition";

export * from "./core/competition";

export const districtCount = core.districtCount(ctx);
export const channelCount = core.channelCount(ctx);
