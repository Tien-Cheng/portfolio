import type { APIRoute } from "astro";
import { resourceGroups } from "../../data/resources";
import { readPdf } from "../../lib/pdf";
import { listFiles } from "../../lib/resources";

export function getStaticPaths() {
  return listFiles(resourceGroups).map(({ slug }) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const pdf = await readPdf("resource-pdfs", params.slug);
  return new Response(pdf, { headers: { "Content-Type": "application/pdf" } });
};
