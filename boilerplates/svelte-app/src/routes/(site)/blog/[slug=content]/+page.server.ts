import { posts } from "#lib/content.js";
import { postMeta } from "#lib/content.server.js";
import { prevNext, relatedPosts } from "@hmziqrs/brand-core/content";
import { getLocale } from "$paraglide/runtime.js";
import type { PageServerLoad } from "./$types";

function currentLocale(): string | undefined {
  try {
    return getLocale();
  } catch {
    return undefined;
  }
}

export const load: PageServerLoad = async ({ params }) => {
  const locale = currentLocale();
  const meta = await postMeta(locale ?? "", params.slug);
  const all = await posts({ locale });
  const candidates = all.map((item) => ({ ...item, category: item.category ?? item.topic }));
  const current = candidates.find((item) => item.slug === params.slug);
  const related = relatedPosts(candidates, { id: params.slug, tags: current?.tags, category: current?.category }, 3);
  const { prev, next } = prevNext(all, params.slug);
  const toNeighbour = (item: (typeof all)[number] | undefined) =>
    item ? { title: item.title, href: item.href ?? "/blog/" + item.slug } : undefined;
  return {
    toc: meta?.toc ?? [],
    minutes: meta?.minutes ?? 0,
    related,
    prev: toNeighbour(prev),
    next: toNeighbour(next),
  };
};
