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
    for (const tag of new Set(item.tags ?? [])) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const tags = [...counts.entries()]
    .map(([tag, count]) => ({
      tag,
      count,
      href: localizeHref(`/tags/${encodeURIComponent(tag)}`, resolved),
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, resolved ?? "en"));
  return { tags };
}
