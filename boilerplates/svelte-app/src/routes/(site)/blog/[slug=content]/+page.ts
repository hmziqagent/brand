import { post } from "#lib/content.js";
import { error } from "@sveltejs/kit";
import { getLocale } from "$paraglide/runtime.js";
import type { PageLoadEvent } from "./$types";

export async function load({ params, data }: PageLoadEvent) {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  const detail = await post(locale ?? "", params.slug);
  if (!detail) error(404, "Post not found");
  return {
    entry: detail.entry,
    item: { ...detail.item, minutes: data.minutes },
    toc: data.toc,
    minutes: data.minutes,
    related: data.related,
    prev: data.prev,
    next: data.next,
  };
}
