import { ogPngForSlug, ogSlugs } from "#lib/site-index.js";
import { error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const prerender = true;

export async function entries() {
  return (await ogSlugs()).map((slug) => ({ slug }));
}

export const GET: RequestHandler = async ({ params }) => {
  const slug = params.slug ?? "";
  if (!slug || !(await ogSlugs()).includes(slug)) error(404, "Not found");
  return new Response(new Uint8Array(await ogPngForSlug(slug)), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
};
