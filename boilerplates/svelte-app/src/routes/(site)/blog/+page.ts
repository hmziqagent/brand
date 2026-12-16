import { posts } from "#lib/content.js";
import { getLocale } from "$paraglide/runtime.js";

export async function load() {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  const items = await posts({ locale });
  const topics = [...new Set(items.flatMap((item) => (item.topic ? [item.topic] : [])))];
  return { posts: items, topics };
}
