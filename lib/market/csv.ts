/* CSV, in one place. The text (quoting, filenames) is the metric core's
   (./core/csv.ts); the download itself is the browser's, so it stays
   here. */
import { toCsvText, type CsvTable } from "./core/csv";

export * from "./core/csv";

export function downloadCsv(name: string, table: CsvTable): void {
  /* A BOM, because Excel opens UTF-8 without one as Latin-1 and every
     Arabic outlet name arrives as mojibake. */
  const blob = new Blob([`﻿${toCsvText(table)}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
