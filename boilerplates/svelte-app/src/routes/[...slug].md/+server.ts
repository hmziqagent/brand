import { slugForTwin, twinByParam, twinContent, twinList } from "#lib/site-index.js";
import { error } from "@sveltejs/kit";
import { getLocale } from "$paraglide/runtime.js";
import type { RequestHandler } from "./$types";

export const prerender = true;

export async function entries() {
  const twins = await twinList();
  return twins.filter((twin) => twin.entry.path !== "/").map((twin) => ({ slug: slugForTwin(twin, ".md") }));
}

function localeOf(): string | undefined {
  try {
    return getLocale();
  } catch {
    return undefined;
  }
}

export const GET: RequestHandler = async ({ params }) => {
  const twin = await twinByParam(params.slug ?? "", ".md", localeOf());
  if (!twin) error(404, "Not found");
  return new Response(twinContent(twin, ".md"), {
    headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};
