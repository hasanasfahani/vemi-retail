/* The portal's binding of the metric core (./core/insightShare.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/insightShare";
import type { DecisionInsight } from "./core/insightModel";

export { insightUrl } from "./core/insightShare";

export const mailtoFor = (insight: DecisionInsight, month: string, url: string): string =>
  core.mailtoFor(ctx, insight, month, url);
