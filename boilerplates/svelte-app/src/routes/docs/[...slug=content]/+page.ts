import { docsSite } from "#lib/content.js";
import { baseLocale } from "$paraglide/runtime.js";

export async function entries() {
  const view = await docsSite(baseLocale);
  return view.order.map((slug) => ({ slug }));
}
