import {
  blogSchema,
  docsSchema,
  type BlogFrontmatter,
  type DocsFrontmatter,
} from "@hmziqrs/brand-core/content-schemas";
import { groupTranslations, parseLocaleSuffix, prevNext, toPostItem } from "@hmziqrs/brand-core/content";
import {
  docsForLocale,
  docsSiteFromEntries,
  docsTrail,
  type DocsEntryInput,
  type DocsPageData,
  type DocsSiteData,
} from "@hmziqrs/brand-core/docs-reference";
import type { PostItem, TocItem } from "@hmziqrs/brand-core/vocabulary";
import type { Component } from "svelte";
import { localizeHref } from "$brand/i18n/href.js";
import { baseLocale, getLocale, locales } from "$paraglide/runtime.js";
import siteConfig from "./site.ts";

export { groupTranslations, parseLocaleSuffix };

export type RawEntry<T> = {
  id: string;
  slug: string;
  locale: string;
  filePath: string;
  relativePath: string;
  metadata: T;
  body: string;
  Content: Component;
};

export type BlogEntry = RawEntry<BlogFrontmatter>;
export type DocsEntry = RawEntry<DocsFrontmatter>;

export type BlogPostItem = {
  id: string;
  slug: string;
  locale: string;
  title: string;
  summary?: string;
  description?: string;
  date: string;
  updated?: string;
  minutes?: number;
  topic?: string;
  category?: string;
  tags?: readonly string[];
  href?: string;
  cover?: PostItem["cover"];
  art?: PostItem["art"];
  author?: string;
};

export type Toc = TocItem;

const LOCALES: readonly string[] = locales;

function currentLocale(locale?: string): string {
  if (locale && LOCALES.includes(locale)) return locale;
  try {
    const found = getLocale();
    if (found && LOCALES.includes(found)) return found;
  } catch {
    return baseLocale;
  }
  return baseLocale;
}

type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: Array<{ path: Array<PropertyKey>; message: string }> } };

function parseMetadata<T>(
  schema: { safeParse: (value: unknown) => ParseResult<T> },
  metadata: unknown,
  filePath: string,
): T {
  const result = schema.safeParse(metadata);
  if (!result.success)
    throw new Error(
      `${filePath}: ${result.error.issues.map((issue) => `${issue.path.join(".") || "metadata"}: ${issue.message}`).join("; ")}`,
    );
  return result.data;
}

function identity(relativeNoExt: string): { slug: string; locale: string } {
  const segments = relativeNoExt.split("/").filter(Boolean);
  let folderLocale: string | undefined;
  const first = segments[0] ?? "";
  if (LOCALES.includes(first)) folderLocale = segments.shift();
  const parsed = parseLocaleSuffix(segments.join("/"), LOCALES);
  return { slug: parsed.slug, locale: parsed.locale ?? folderLocale ?? baseLocale };
}

function afterRoot(path: string, marker: string): string {
  const at = path.indexOf(`/${marker}/`);
  return at === -1 ? path : path.slice(at + marker.length + 2);
}

function loadEntries<T>(
  mods: Record<string, () => Promise<unknown>>,
  raws: Record<string, () => Promise<string>>,
  marker: string,
  parse: (metadata: unknown, filePath: string) => T,
): Promise<Array<RawEntry<T>>> {
  return Promise.all(
    Object.keys(mods).map(async (path) => {
      const [mod, body] = await Promise.all([mods[path]?.(), raws[path]?.()]);
      const relativeNoExt = afterRoot(path, marker).replace(/\.md$/, "");
      const { slug, locale } = identity(relativeNoExt);
      return {
        id: `${slug}.${locale}`,
        slug,
        locale,
        filePath: path,
        relativePath: `${relativeNoExt}.md`,
        metadata: parse((mod as { metadata: unknown }).metadata, path),
        body: body ?? "",
        Content: (mod as { default: Component }).default,
      };
    }),
  );
}

const blogModules = import.meta.glob("/src/content/blog/**/*.md");
const blogSources = import.meta.glob("/src/content/blog/**/*.md", { query: "?raw", import: "default" });
const docsModules = import.meta.glob("/src/content/docs/**/*.md");
const docsSources = import.meta.glob("/src/content/docs/**/*.md", { query: "?raw", import: "default" });

let blogCache: Promise<BlogEntry[]> | undefined;
let docsCache: Promise<DocsEntry[]> | undefined;

export function blogEntries(): Promise<BlogEntry[]> {
  blogCache ??= loadEntries(blogModules, blogSources, "blog", (metadata, filePath) =>
    parseMetadata(blogSchema, metadata, filePath),
  );
  return blogCache;
}

export function docsEntries(): Promise<DocsEntry[]> {
  docsCache ??= loadEntries(docsModules, docsSources, "docs", (metadata, filePath) =>
    parseMetadata(docsSchema, metadata, filePath),
  );
  return docsCache;
}

export const allBlogEntries = blogEntries;
export const allDocsEntries = docsEntries;

function toItem(entry: BlogEntry, locale: string, minutes?: number): BlogPostItem {
  const item = toPostItem(
    {
      id: entry.slug,
      slug: entry.slug,
      title: entry.metadata.title,
      description: entry.metadata.description,
      date: entry.metadata.date,
      updated: entry.metadata.updated,
      category: entry.metadata.category,
      topic: entry.metadata.category,
      tags: entry.metadata.tags,
      cover: typeof entry.metadata.cover === "string" ? entry.metadata.cover : undefined,
      cover_alt: entry.metadata.cover_alt,
      cover_line_art: entry.metadata.cover_line_art,
      art: entry.metadata.art,
      minutes,
    },
    { locale, href: (candidate) => localizeHref(`/blog/${candidate.slug ?? entry.slug}`, locale) },
  );
  return {
    id: entry.slug,
    slug: entry.slug,
    locale,
    title: item.title,
    summary: item.summary,
    description: entry.metadata.description,
    date: item.date,
    updated: item.updated,
    minutes: item.minutes,
    topic: item.topic,
    category: entry.metadata.category,
    tags: item.tags,
    href: item.href,
    cover: item.cover,
    art: item.art as PostItem["art"],
    author: entry.metadata.author,
  };
}

export async function posts(options: { locale?: string; includeDrafts?: boolean } = {}): Promise<BlogPostItem[]> {
  const locale = currentLocale(options.locale);
  const entries = await blogEntries();
  const groups = groupTranslations(entries, LOCALES);
  return groups
    .flatMap((group) => {
      const entry = group.byLocale[locale];
      return entry ? [entry] : [];
    })
    .filter((entry) => options.includeDrafts ?? !entry.metadata.draft)
    .sort((a, b) => new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime())
    .map((entry) => toItem(entry, locale));
}

export type PostDetail = {
  entry: BlogEntry;
  item: BlogPostItem;
};

export async function post(localeOrSlug: string, slugArg?: string): Promise<PostDetail | undefined> {
  const slug = slugArg ?? localeOrSlug;
  const locale = slugArg === undefined ? currentLocale() : currentLocale(localeOrSlug);
  const entries = (await blogEntries()).filter((entry) => entry.slug === slug && !entry.metadata.draft);
  const entry = entries.find((item) => item.locale === locale);
  if (!entry) return undefined;
  return { entry, item: toItem(entry, locale) };
}

function docsBuilderInput(entry: DocsEntry): DocsEntryInput {
  return {
    id: `${entry.locale}/${entry.slug}`,
    locale: entry.locale,
    slugPath: entry.slug,
    filePath: entry.relativePath,
    data: {
      title: entry.metadata.title,
      lede: entry.metadata.lede,
      section: entry.metadata.group ?? undefined,
      order: entry.metadata.order,
      updated: entry.metadata.updated,
      reviewed: entry.metadata.reviewed,
      edit: entry.metadata.edit === true ? undefined : entry.metadata.edit,
      applies: entry.metadata.applies,
      badge: entry.metadata.badge,
      translationKey: entry.metadata.translationKey,
      draft: entry.metadata.draft,
    },
  };
}

function docsBuilt(entries: DocsEntry[]): DocsSiteData {
  return docsSiteFromEntries(entries.map(docsBuilderInput), {
    product: siteConfig.wordmark ?? siteConfig.name,
    base: siteConfig.url,
    github: siteConfig.github ?? "",
    contentDir: "src/content/docs",
    docsRoot: "/docs",
    locales: [...LOCALES],
  });
}

export async function docsSite(locale?: string): Promise<DocsSiteData> {
  const resolved = currentLocale(locale);
  const built = docsBuilt(await docsEntries());
  return docsForLocale(built, resolved);
}

export type DocDetail = {
  entry: DocsEntry;
  page: DocsPageData;
  site: DocsSiteData;
  locale: string;
  prev?: { id: string; title: string; href: string };
  next?: { id: string; title: string; href: string };
  trail: Array<{ label: string; href?: string }>;
  path: string;
};

function stripIndexSlug(slug: string): string {
  if (slug === "index") return "";
  return slug.endsWith("/index") ? slug.slice(0, -"/index".length) : slug;
}

export async function doc(localeOrSlug: string, slugArg?: string): Promise<DocDetail | undefined> {
  const locale = slugArg === undefined ? currentLocale() : currentLocale(localeOrSlug);
  const rawSlug = (slugArg ?? localeOrSlug).replace(/^\/+/, "").replace(/\/+$/, "");
  const entries = await docsEntries();
  const built = docsBuilt(entries);
  const view = docsForLocale(built, locale);
  const startKey = built.pages[built.start]?.translationKey ?? built.start;
  const wanted = rawSlug === "" ? startKey : rawSlug;
  const page = Object.values(built.pages).find(
    (candidate) =>
      !candidate.draft &&
      candidate.locale === locale &&
      (candidate.slug === wanted || candidate.translationKey === wanted),
  );
  if (!page) return undefined;
  const entry =
    entries.find((item) => item.locale === page.locale && stripIndexSlug(item.slug) === page.slug) ??
    entries.find((item) => item.locale === page.locale && item.slug === wanted);
  if (!entry) return undefined;
  const ordered = built.order.flatMap((key) => {
    const found = Object.values(built.pages).find(
      (item) => !item.draft && item.translationKey === key && item.locale === locale,
    );
    return found
      ? [{ id: key, title: found.title, href: localizeHref(found.slug ? `/docs/${found.slug}` : "/docs", locale) }]
      : [];
  });
  const { prev, next } = prevNext(ordered, page.translationKey);
  return {
    entry,
    page,
    site: view,
    locale,
    prev,
    next,
    trail: docsTrail(view, page),
    path: localizeHref(page.slug ? `/docs/${page.slug}` : "/docs", locale),
  };
}
