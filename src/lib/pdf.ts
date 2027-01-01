import { lstat, readFile } from "node:fs/promises";
import { resolve } from "node:path";

/** Reads an approved PDF from its private input directory, failing the build if it is missing or invalid. */
export async function readPdf(directory: string, slug: string | undefined) {
  const file = resolve(directory, `${slug}.pdf`);
  if (!(await lstat(file)).isFile()) throw new Error(`Expected a regular file: ${file}`);
  const pdf = await readFile(file);
  if (pdf.toString("ascii", 0, 5) !== "%PDF-") throw new Error(`Missing PDF header: ${file}`);
  return pdf;
}
