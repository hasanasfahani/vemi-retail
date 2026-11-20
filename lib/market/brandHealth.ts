/* The portal's binding of the metric core (./core/brandHealth.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/brandHealth";

export * from "./core/brandHealth";

export const isPortfolio = (brandId: string): boolean => core.isPortfolio(ctx, brandId);
