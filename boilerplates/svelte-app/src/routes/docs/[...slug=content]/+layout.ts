import { doc } from "#lib/content.js";
import { error } from "@sveltejs/kit";
import { getLocale } from "$paraglide/runtime.js";
import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = async ({ params, data }) => {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  const found = await doc(locale ?? "", params.slug ?? "");
  if (!found) error(404, "Docs page not found");
  return {
    site: found.site,
    page: found.page,
    locale: found.locale,
    toc: data.toc,
    prev: found.prev,
    next: found.next,
    trail: found.trail,
    path: found.path,
    entry: found.entry,
  };
};
