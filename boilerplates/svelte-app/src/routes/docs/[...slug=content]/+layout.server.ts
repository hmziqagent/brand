import { docToc } from "#lib/content.server.js";
import { getLocale } from "$paraglide/runtime.js";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ params }) => {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  return { toc: await docToc(locale ?? "", params.slug ?? "") };
};
