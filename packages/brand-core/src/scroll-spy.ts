import type { TocItem } from "./vocabulary.ts";

export function scrollSpy(ids: string[], onChange: (id: string) => void): () => void {
  const heads = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
  let frame = 0;
  const update = () => {
    frame = 0;
    const line = window.innerHeight * 0.3;
    let id = heads[0]?.id;
    for (const h of heads) if (h.getBoundingClientRect().top <= line) id = h.id;
    if (id) onChange(id);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
  };
}

export function slug(text: string, locale?: string): string {
  const folded = text
    .toLocaleLowerCase(locale)
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC");
  return folded.replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/(^-|-$)/g, "");
}

export function slugs(texts: readonly string[], locale?: string): string[] {
  const used = new Set<string>();
  return texts.map((text, i) => {
    const base = slug(text, locale);
    let id = base && !used.has(base) ? base : `section-${i + 1}`;
    for (let n = 2; used.has(id); n++) id = `section-${i + 1}-${n}`;
    used.add(id);
    return id;
  });
}

export type HeadingInfo = { depth: number; slug: string; text: string };

export function tocFrom(headings: readonly HeadingInfo[], depths: readonly number[] = [2, 3]): TocItem[] {
  if (!depths.length) return [];
  const top = Math.min(...depths);
  return headings
    .filter((h) => depths.includes(h.depth) && h.slug)
    .map((h) => ({ id: h.slug, label: h.text, depth: h.depth === top ? 2 : 3 }));
}
