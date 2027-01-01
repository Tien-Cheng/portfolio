import type { APIRoute } from "astro";
import { resourceFiles } from "../../data/resources";
import { readPdf } from "../../lib/pdf";

export function getStaticPaths() {
  return resourceFiles.map(({ slug }) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const pdf = await readPdf("resource-pdfs", params.slug);
  return new Response(pdf, { headers: { "Content-Type": "application/pdf" } });
};
