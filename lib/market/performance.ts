/* The portal's binding of the metric core (./core/performance.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";

export * from "./core/performance";

export const clientSkus = ctx.clientSkus;
