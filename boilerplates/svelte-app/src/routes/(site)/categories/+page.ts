import { posts } from "#lib/content.js";
import { localizeHref } from "$brand/i18n/href.js";
import { getLocale } from "$paraglide/runtime.js";

export async function load() {
  let locale: string | undefined;
  try {
    locale = getLocale();
  } catch {
    locale = undefined;
  }
  const items = await posts({ locale });
  const resolved = items[0]?.locale ?? locale;
  const counts = new Map<string, number>();
  for (const item of items) {
    const category = item.category ?? item.topic;
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const categories = [...counts.entries()]
    .map(([category, count]) => ({
      category,
      count,
      href: localizeHref(`/category/${encodeURIComponent(category)}`, resolved),
    }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category, resolved ?? "en"));
  return { categories };
}
