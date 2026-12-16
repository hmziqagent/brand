import { headingsFromHast, parseMarkdown } from "@hmziqrs/brand-core/markdown/extract";
import type { TocItem } from "@hmziqrs/brand-core/vocabulary";
import { doc, post } from "./content.ts";

function tocOf(headings: Array<{ id: string; text: string; depth: number }>): TocItem[] {
  return headings.map((heading) => ({
    id: heading.id,
    label: heading.text,
    depth: heading.depth === 3 ? 3 : 2,
  }));
}

export async function postMeta(locale: string, slug: string): Promise<{ toc: TocItem[]; minutes: number } | undefined> {
  const detail = await post(locale, slug);
  if (!detail) return undefined;
  const parsed = await parseMarkdown(detail.entry.body);
  return { toc: tocOf(headingsFromHast(parsed.hast)), minutes: parsed.minutes };
}

export async function docToc(locale: string, slug: string): Promise<TocItem[]> {
  const found = await doc(locale, slug);
  if (!found) return [];
  const parsed = await parseMarkdown(found.entry.body);
  return tocOf(headingsFromHast(parsed.hast));
}
