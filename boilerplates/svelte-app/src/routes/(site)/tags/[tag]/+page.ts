import { posts } from "#lib/content.js";
import { error } from "@sveltejs/kit";
import { getLocale } from "$paraglide/runtime.js";
import type { PageLoadEvent } from "./$types";

export async function load({ params }: PageLoadEvent) {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  const items = await posts({ locale });
  const filtered = items.filter((item) => (item.tags ?? []).includes(params.tag));
  if (filtered.length === 0) error(404, "Tag not found");
  return { tag: params.tag, posts: filtered };
}
