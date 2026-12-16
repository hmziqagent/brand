import { getCollection, render } from "astro:content";
import { groupTranslations, parseLocaleSuffix, toPostItem, type PostCoverInput } from "@hmziqrs/brand-core/content";
import type { SiteEntry } from "@hmziqrs/brand-core/site-index";
import type { PostItem } from "@hmziqrs/brand-core/vocabulary";
import { parseMarkdown } from "@hmziqrs/brand-core/markdown/extract";
import settings from "../../project.inlang/settings.json";
import site from "../site";

export const locales: readonly string[] = (settings as { locales?: readonly string[] }).locales?.length
  ? (settings as { locales: readonly string[] }).locales
  : ["en", "ar"];
export const baseLocale: string = locales[0] ?? "en";

export const staticPagePaths = [
  "/",
  "/about/",
  "/contact/",
  "/faq/",
  "/privacy/",
  "/terms/",
  "/pricing/",
  "/changelog/",
] as const;

function stripFolderLocale(slug: string): string {
  const parts = slug.split("/").filter(Boolean);
  const first = parts[0] ?? "";
  if (locales.some((locale) => locale.toLowerCase() === first.toLowerCase()) && parts.length > 1) parts.shift();
  return parts.join("/");
}

function docsSlugPath(id: string): string {
  return stripFolderLocale(parseLocaleSuffix(id, locales).slug);
}

function orderedLocales(present: readonly string[]): string[] {
  return [
    ...locales.filter((locale) => present.includes(locale)),
    ...present.filter((locale) => !locales.includes(locale)),
  ];
}

function staticTitle(path: string): string {
  if (path === "/") return site.name;
  const clean = path.replace(/\/+$/, "");
  const fromNav = site.nav.find((item) => "href" in item && item.href === clean);
  if (fromNav && "label" in fromNav) return fromNav.label;
  const segment = clean.split("/").filter(Boolean).at(-1) ?? "";
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

type BlogCollectionEntry = Awaited<ReturnType<typeof getCollection<"blog">>>[number];
type DocsCollectionEntry = Awaited<ReturnType<typeof getCollection<"docs">>>[number];

export async function publishedBlogEntries(): Promise<BlogCollectionEntry[]> {
  return (await getCollection("blog")).filter((entry) => !entry.data.draft);
}

export async function blogGroups() {
  return groupTranslations(await publishedBlogEntries(), locales);
}

export function blogItemFor(entry: BlogCollectionEntry, locale: string, href: string): PostItem {
  const parsed = parseLocaleSuffix(entry.id, locales);
  const item = toPostItem(
    {
      id: entry.id,
      slug: parsed.slug,
      title: entry.data.title,
      description: entry.data.description,
      date: entry.data.date,
      updated: entry.data.updated,
      category: entry.data.category,
      tags: entry.data.tags,
      cover: entry.data.cover as PostCoverInput | undefined,
      cover_alt: entry.data.cover_alt,
      cover_line_art: entry.data.cover_line_art,
      art: entry.data.art,
    },
    { locale, href },
  );
  return item as PostItem;
}

export async function blogItems(locale: string, hrefFor: (slug: string) => string): Promise<PostItem[]> {
  const groups = await blogGroups();
  const items = await Promise.all(
    groups.map(async (group): Promise<PostItem | undefined> => {
      const entry = group.byLocale[locale];
      if (!entry) return undefined;
      const blogEntry = entry;
      const parsed = await parseMarkdown(blogEntry.body ?? "");
      const item: PostItem = { ...blogItemFor(blogEntry, locale, hrefFor(group.slug)), minutes: parsed.minutes };
      return item;
    }),
  );
  return items
    .filter((item): item is PostItem => item !== undefined)
    .sort((a, b) => String(b.date).localeCompare(String(a.date), locale));
}

async function htmlOf(entry: BlogCollectionEntry): Promise<string | undefined> {
  await render(entry);
  return (entry as { rendered?: { html?: string } }).rendered?.html;
}

const staticEntries: SiteEntry[] = staticPagePaths.map((path) => ({
  slug: path === "/" ? "" : path.replace(/^\/|\/$/g, ""),
  kind: "page",
  title: staticTitle(path),
  ...(path === "/" && site.description ? { description: site.description } : {}),
  path,
  locales,
  body: "",
}));

let cached: Promise<readonly SiteEntry[]> | undefined;

export function siteIndex(): Promise<readonly SiteEntry[]> {
  cached ??= buildSiteIndex();
  return cached;
}

async function postEntries(): Promise<SiteEntry[]> {
  const blogEntries = await publishedBlogEntries();
  const posts: SiteEntry[] = [];
  for (const group of groupTranslations(blogEntries, locales)) {
    const byLocale: Record<string, BlogCollectionEntry> = {};
    for (const entry of group.entries) {
      const parsed = parseLocaleSuffix(entry.id, locales);
      byLocale[parsed.locale ?? baseLocale] = entry;
    }
    const present = orderedLocales(Object.keys(byLocale));
    const baseBlog = byLocale[baseLocale] ?? byLocale[present[0] ?? baseLocale] ?? group.entries[0];
    if (!baseBlog) continue;
    const bodies: Record<string, string> = {};
    const htmls: Record<string, string> = {};
    for (const locale of present) {
      const entry = byLocale[locale];
      if (!entry) continue;
      bodies[locale] = entry.body ?? "";
      const html = await htmlOf(entry);
      if (html !== undefined) htmls[locale] = html;
    }
    posts.push({
      slug: "blog/" + group.slug,
      kind: "blog",
      title: baseBlog.data.title,
      titles: entryTitles(byLocale, present),
      description: baseBlog.data.description,
      path: "/blog/" + group.slug + "/",
      locales: present,
      body: baseBlog.body ?? "",
      bodies,
      html: htmls[baseLocale],
      htmls,
      date: baseBlog.data.date,
      updated: baseBlog.data.updated,
      topic: baseBlog.data.category,
      section: baseBlog.data.category,
      tags: baseBlog.data.tags,
      author: baseBlog.data.author,
      cover: baseBlog.data.cover as SiteEntry["cover"],
    });
  }
  return posts;
}

function entryTitles<T extends { data: { title: string } }>(
  byLocale: Record<string, T>,
  present: readonly string[],
): Record<string, string> {
  const titles: Record<string, string> = {};
  for (const locale of present) {
    const localized = byLocale[locale];
    if (localized) titles[locale] = localized.data.title;
  }
  return titles;
}

function docsLocaleOf(entry: DocsCollectionEntry): string {
  const parsed = parseLocaleSuffix(entry.id, locales);
  const folder = entry.id.split("/")[0] ?? "";
  return parsed.locale ?? (locales.includes(folder) ? folder : baseLocale);
}

function presentDocsLocales(byLocale: Record<string, DocsCollectionEntry>): string[] {
  return orderedLocales(Object.keys(byLocale).filter((locale) => byLocale[locale] && !byLocale[locale].data.draft));
}

function docsEntry(slugPath: string, list: DocsCollectionEntry[]): SiteEntry | undefined {
  const byLocale: Record<string, DocsCollectionEntry> = {};
  for (const entry of list) byLocale[docsLocaleOf(entry)] = entry;
  const present = presentDocsLocales(byLocale);
  if (!present.length) return undefined;
  const base = byLocale[baseLocale] ?? byLocale[present[0] ?? baseLocale];
  if (!base) return undefined;
  const bodies: Record<string, string> = {};
  for (const locale of present) {
    const entry = byLocale[locale];
    if (entry) bodies[locale] = entry.body ?? "";
  }
  return {
    slug: "docs/" + slugPath,
    kind: "docs",
    title: byLocale[baseLocale]?.data.title ?? base.data.title,
    titles: entryTitles(byLocale, present),
    description: base.data.lede,
    path: "/docs/" + slugPath + "/",
    locales: present,
    body: base.body ?? "",
    bodies,
    date: base.data.updated ?? base.data.reviewed,
    updated: base.data.updated,
    section: base.data.group ?? undefined,
    order: base.data.order,
  };
}

async function docsEntries(): Promise<SiteEntry[]> {
  const all = await getCollection("docs");
  const docsBySlug = new Map<string, DocsCollectionEntry[]>();
  for (const entry of all) {
    const slugPath = docsSlugPath(entry.id);
    const list = docsBySlug.get(slugPath) ?? [];
    list.push(entry);
    docsBySlug.set(slugPath, list);
  }
  return [...docsBySlug.entries()].flatMap(([slugPath, list]) => {
    const entry = docsEntry(slugPath, list);
    return entry ? [entry] : [];
  });
}

async function buildSiteIndex(): Promise<readonly SiteEntry[]> {
  return [...staticEntries, ...(await postEntries()), ...(await docsEntries())];
}
