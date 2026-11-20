/* The portal's binding of the metric core (./core/composite.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/composite";

export * from "./core/composite";

export const executionComposite = (rows: core.CompositeRows, par: number): core.Composite =>
  core.executionComposite(ctx, rows, par);
