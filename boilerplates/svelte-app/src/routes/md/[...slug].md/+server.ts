import { slugForTwin, twinByParam, twinContent, twinList } from "#lib/site-index.js";
import { error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const prerender = true;

export async function entries() {
  const twins = await twinList();
  return twins.filter((twin) => twin.entry.path !== "/").map((twin) => ({ slug: slugForTwin(twin, ".md") }));
}

export const GET: RequestHandler = async ({ params }) => {
  const twin = await twinByParam(params.slug ?? "", ".md");
  if (!twin) error(404, "Not found");
  return new Response(twinContent(twin, ".md"), {
    headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};
