import type { APIRoute } from "astro";
import { cheatsheets } from "../../data/cheatsheets";
import { readPdf } from "../../lib/pdf";

export function getStaticPaths() {
  return cheatsheets.map(({ slug }) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const pdf = await readPdf("cheatsheet-pdfs", params.slug);
  return new Response(pdf, { headers: { "Content-Type": "application/pdf" } });
};
