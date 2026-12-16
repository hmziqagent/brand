import { BRAND_BASE_LOCALE, BRAND_LOCALES } from "./i18n/packs.ts";

export function readingMinutes(words: number, wpm = 200): number {
  if (!Number.isFinite(words) || words <= 0) return 0;
  const rate = Number.isFinite(wpm) && wpm > 0 ? wpm : 200;
  return Math.max(1, Math.ceil(words / rate));
}

export function readingTimeLabel(minutes: number, locale: string = BRAND_BASE_LOCALE): string {
  const value = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  try {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "long" }).format(value);
  } catch {
    return new Intl.NumberFormat(BRAND_BASE_LOCALE, { style: "unit", unit: "minute", unitDisplay: "long" }).format(
      value,
    );
  }
}

export type RelatedPost = {
  id: string;
  tags?: readonly string[];
  category?: string;
  date?: string | Date;
};

export type RelatedCurrent = {
  id: string;
  tags?: readonly string[];
  category?: string;
};

export function relatedPosts<T extends RelatedPost>(posts: readonly T[], current: RelatedCurrent, limit = 3): T[] {
  if (limit <= 0) return [];
  const own = new Set(current.tags ?? []);
  const scored = posts
    .map((post, index) => {
      if (post.id === current.id) return undefined;
      const shared = (post.tags ?? []).filter((tag) => own.has(tag)).length;
      const score = shared * 2 + (current.category && post.category === current.category ? 1 : 0);
      return score > 0 ? { post, index, score } : undefined;
    })
    .filter((entry): entry is { post: T; index: number; score: number } => entry !== undefined);
  scored.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    const ad = a.post.date ? new Date(a.post.date).getTime() : Number.NaN;
    const bd = b.post.date ? new Date(b.post.date).getTime() : Number.NaN;
    if (Number.isFinite(ad) && Number.isFinite(bd) && ad !== bd) return bd - ad;
    return a.index - b.index;
  });
  return scored.slice(0, limit).map((entry) => entry.post);
}

export function prevNext<T extends { id: string }>(sorted: readonly T[], id: string): { prev?: T; next?: T } {
  const index = sorted.findIndex((entry) => entry.id === id);
  if (index === -1) return {};
  return {
    ...(index > 0 ? { prev: sorted[index - 1] } : {}),
    ...(index < sorted.length - 1 ? { next: sorted[index + 1] } : {}),
  };
}

export type LocaleSuffix = {
  slug: string;
  locale?: string;
};

export function parseLocaleSuffix(id: string, locales: readonly string[] = BRAND_LOCALES): LocaleSuffix {
  const cleaned = id
    .replace(/\\/g, "/")
    .replace(/^\//, "")
    .replace(/\.(mdx?|markdown)$/i, "");
  const segments = cleaned.split("/").filter(Boolean);
  const known = new Map(locales.map((locale) => [locale.toLowerCase(), locale] as const));
  let locale: string | undefined;
  const last = segments.length - 1;
  const tail = segments[last] ?? "";
  const dot = tail.lastIndexOf(".");
  if (dot > 0) {
    const suffix = tail.slice(dot + 1).toLowerCase();
    const found = known.get(suffix);
    if (found) {
      locale = found;
      segments[last] = tail.slice(0, dot);
    }
  }
  if (!locale && segments.length > 1) {
    const found = known.get((segments[0] ?? "").toLowerCase());
    if (found) {
      locale = found;
      segments.shift();
    }
  }
  return { slug: segments.join("/"), ...(locale ? { locale } : {}) };
}

export type TranslationEntry = {
  id: string;
  locale?: string;
};

export type TranslationGroup<T extends TranslationEntry> = {
  slug: string;
  byLocale: Record<string, T>;
  entries: T[];
};

export function groupTranslations<T extends TranslationEntry>(
  entries: readonly T[],
  locales: readonly string[] = BRAND_LOCALES,
): TranslationGroup<T>[] {
  const groups = new Map<string, TranslationGroup<T>>();
  for (const entry of entries) {
    const parsed = parseLocaleSuffix(entry.id, locales);
    const slug = parsed.slug;
    const locale = entry.locale ?? parsed.locale;
    const group = groups.get(slug) ?? { slug, byLocale: {}, entries: [] };
    group.entries.push(entry);
    if (locale) group.byLocale[locale] = entry;
    groups.set(slug, group);
  }
  return [...groups.values()].sort((a, b) => a.slug.localeCompare(b.slug, locales[0] ?? BRAND_BASE_LOCALE));
}

export function isPublished(entry: { draft?: boolean }, includeDrafts = false): boolean {
  return includeDrafts || !entry.draft;
}

export type PostCoverInput =
  | string
  | { src: string | { src: string }; alt?: string; width?: number; height?: number; lineArt?: boolean };

export type PostCover = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  lineArt?: boolean;
};

export type PostEntryLike = {
  id?: string;
  slug?: string;
  title: string;
  description?: string;
  summary?: string;
  date: string | Date;
  updated?: string | Date;
  category?: string;
  topic?: string;
  tags?: readonly string[];
  cover?: PostCoverInput;
  cover_alt?: string;
  cover_line_art?: boolean;
  art?: string;
  minutes?: number;
  href?: string;
};

export type PostItemLike = {
  id?: string;
  slug?: string;
  title: string;
  summary?: string;
  date: string;
  updated?: string;
  minutes?: number;
  topic?: string;
  tags?: readonly string[];
  href?: string;
  cover?: PostCover;
  art?: string;
  locale?: string;
};

function isoDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
}

function coverOf(entry: PostEntryLike): PostCover | undefined {
  if (!entry.cover) return undefined;
  if (typeof entry.cover === "string") {
    return {
      src: entry.cover,
      alt: entry.cover_alt ?? "",
      ...(entry.cover_line_art ? { lineArt: true } : {}),
    };
  }
  const src = typeof entry.cover.src === "string" ? entry.cover.src : entry.cover.src.src;
  return {
    src,
    alt: entry.cover.alt ?? entry.cover_alt ?? "",
    ...(entry.cover.width !== undefined ? { width: entry.cover.width } : {}),
    ...(entry.cover.height !== undefined ? { height: entry.cover.height } : {}),
    ...((entry.cover.lineArt ?? entry.cover_line_art) ? { lineArt: true } : {}),
  };
}

function hrefOf(entry: PostEntryLike, href: PostItemOptions["href"]): string | undefined {
  return typeof href === "function" ? href(entry) : (href ?? entry.href);
}

export type PostItemOptions = {
  locale?: string;
  href?: string | ((entry: PostEntryLike) => string);
};

export function toPostItem(entry: PostEntryLike, options: PostItemOptions = {}): PostItemLike {
  const item: PostItemLike = {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    summary: entry.description ?? entry.summary,
    date: isoDate(entry.date),
    updated: entry.updated === undefined ? undefined : isoDate(entry.updated),
    minutes: entry.minutes,
    topic: entry.category ?? entry.topic,
    tags: entry.tags,
    href: hrefOf(entry, options.href),
    cover: coverOf(entry),
    art: entry.art,
    locale: options.locale,
  };
  for (const key of Object.keys(item) as Array<keyof PostItemLike>) {
    if (item[key] === undefined) delete item[key];
  }
  return item;
}
