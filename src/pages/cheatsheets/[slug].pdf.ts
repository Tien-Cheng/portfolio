import { lstat, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { APIRoute } from "astro";
import { cheatsheets } from "../../data/cheatsheets";

export function getStaticPaths() {
  return cheatsheets.map(({ slug }) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const file = resolve("cheatsheet-pdfs", `${params.slug}.pdf`);
  if (!(await lstat(file)).isFile()) throw new Error(`Expected a regular file: ${file}`);
  const pdf = await readFile(file);
  if (pdf.toString("ascii", 0, 5) !== "%PDF-") throw new Error(`Missing PDF header: ${file}`);
  return new Response(pdf, { headers: { "Content-Type": "application/pdf" } });
};
