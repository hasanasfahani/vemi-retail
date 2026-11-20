/* The portal's binding of the metric core (./core/report.ts): the same
   functions, bound to the portal's market (./index.ts). */

import { marketContext as ctx } from "./index";
import * as core from "./core/report";

export * from "./core/report";

export const reportCsv = (report: core.Report): string => core.reportCsv(ctx, report);
export const reportFileName = (report: core.Report): string => core.reportFileName(ctx, report);
export const headline = (report: core.Report): string => core.headline(ctx, report);
