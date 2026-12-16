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
  const filtered = items.filter((item) => (item.category ?? item.topic) === params.category);
  if (filtered.length === 0) error(404, "Category not found");
  return { category: params.category, posts: filtered };
}
