import { Resvg } from "@resvg/resvg-js";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { render } from "svelte/server";
import { color, readTheme, svgPaint } from "@hmziqrs/brand-core/color";
import { atomFeed, feedItems, rssFeed } from "@hmziqrs/brand-core/feed";
import { localizedPath, localizedSitemap, robotsText } from "@hmziqrs/brand-core/i18n/routing";
import { llmsFullText, llmsSectionsFromIndex, llmsText } from "@hmziqrs/brand-core/llms";
import { ogCardFor, ogPathFor, renderOgPng, type OgCtx } from "@hmziqrs/brand-core/og";
import { stripFrontmatter, type SiteEntry, type SiteIndexInput } from "@hmziqrs/brand-core/site-index";
import { pageMarkdown, pageText, twinEntries, type TwinEntry } from "@hmziqrs/brand-core/twins";
import paletteCss from "@hmziqrs/brand-core/palette.css?raw";
import systemCss from "@hmziqrs/brand-core/system.css?raw";
import settings from "../../project.inlang/settings.json";
import { allBlogEntries, allDocsEntries, groupTranslations, type BlogEntry, type DocsEntry } from "./content.ts";
import site from "./site.ts";

const settingsRecord = settings as { locales?: unknown; baseLocale?: unknown };
export const SITE_LOCALES: readonly string[] =
  Array.isArray(settingsRecord.locales) && settingsRecord.locales.length > 0
    ? (settingsRecord.locales as string[])
    : ["en", "ar"];
export const BASE_LOCALE: string = typeof settingsRecord.baseLocale === "string" ? settingsRecord.baseLocale : "en";

const STANDARD_PAGES: Array<{ slug: string; path: string; title: string }> = [
  { slug: "", path: "/", title: site.name },
  { slug: "about", path: "/about/", title: "About" },
  { slug: "blog", path: "/blog/", title: "Blog" },
  { slug: "docs", path: "/docs/", title: "Docs" },
  { slug: "categories", path: "/categories/", title: "Categories" },
  { slug: "tags", path: "/tags/", title: "Tags" },
  { slug: "pricing", path: "/pricing/", title: "Pricing" },
  { slug: "changelog", path: "/changelog/", title: "Changelog" },
  { slug: "faq", path: "/faq/", title: "FAQ" },
  { slug: "contact", path: "/contact/", title: "Contact" },
  { slug: "privacy", path: "/privacy/", title: "Privacy" },
  { slug: "terms", path: "/terms/", title: "Terms" },
];

function orderedLocales(groups: Array<{ locale: string }>): string[] {
  const present = new Set(groups.map((entry) => entry.locale));
  return SITE_LOCALES.filter((locale) => present.has(locale));
}

function htmlOf(entry: BlogEntry | DocsEntry): string {
  return render(entry.Content).body;
}

function blogSiteEntries(entries: BlogEntry[]): SiteEntry[] {
  const published = entries.filter((entry) => !entry.metadata.draft);
  return groupTranslations(published, SITE_LOCALES).flatMap((group) => {
    const base = group.byLocale[BASE_LOCALE] ?? group.entries[0];
    if (!base) return [];
    const bodies: Record<string, string> = {};
    const htmls: Record<string, string> = {};
    const titles: Record<string, string> = {};
    for (const entry of group.entries) {
      bodies[entry.locale] = stripFrontmatter(entry.body);
      htmls[entry.locale] = htmlOf(entry);
      titles[entry.locale] = entry.metadata.title;
    }
    return [
      {
        slug: `blog/${group.slug}`,
        kind: "blog",
        title: base.metadata.title,
        titles,
        description: base.metadata.description,
        path: `/blog/${group.slug}/`,
        locales: orderedLocales(group.entries),
        body: bodies[base.locale] ?? "",
        bodies,
        html: htmls[base.locale],
        htmls,
        date: base.metadata.date,
        updated: base.metadata.updated,
        topic: base.metadata.category,
        tags: base.metadata.tags,
        author: base.metadata.author ?? site.author?.name,
        cover: typeof base.metadata.cover === "string" ? base.metadata.cover : undefined,
      } satisfies SiteEntry,
    ];
  });
}

function docPathSlug(slug: string): string {
  if (slug === "index") return "";
  return slug.endsWith("/index") ? slug.slice(0, -"/index".length) : slug;
}

function docsSiteEntries(entries: DocsEntry[]): SiteEntry[] {
  const published = entries.filter((entry) => !entry.metadata.draft);
  return groupTranslations(published, SITE_LOCALES).flatMap((group) => {
    const base = group.byLocale[BASE_LOCALE] ?? group.entries[0];
    if (!base) return [];
    const bodies: Record<string, string> = {};
    const htmls: Record<string, string> = {};
    const titles: Record<string, string> = {};
    for (const entry of group.entries) {
      bodies[entry.locale] = stripFrontmatter(entry.body);
      htmls[entry.locale] = htmlOf(entry);
      titles[entry.locale] = entry.metadata.title;
    }
    const clean = docPathSlug(group.slug);
    return [
      {
        slug: `docs/${group.slug}`,
        kind: "docs",
        title: base.metadata.title,
        titles,
        description: base.metadata.lede,
        path: clean ? `/docs/${clean}/` : "/docs/",
        locales: orderedLocales(group.entries),
        body: bodies[base.locale] ?? "",
        bodies,
        html: htmls[base.locale],
        htmls,
        date: base.metadata.updated,
        updated: base.metadata.updated,
        section: base.metadata.group ?? undefined,
        order: base.metadata.order,
      } satisfies SiteEntry,
    ];
  });
}

async function buildIndex(): Promise<SiteIndexInput> {
  const [blog, docs] = await Promise.all([allBlogEntries(), allDocsEntries()]);
  const standard: SiteEntry[] = STANDARD_PAGES.map((page) => ({
    slug: page.slug,
    kind: "page",
    title: page.title,
    description: page.path === "/" ? site.description : undefined,
    path: page.path,
    locales: SITE_LOCALES,
    body: "",
  }));
  return {
    entries: [...standard, ...blogSiteEntries(blog), ...docsSiteEntries(docs)],
    locales: SITE_LOCALES,
    baseLocale: BASE_LOCALE,
    url: site.url,
  };
}

let cache: Promise<SiteIndexInput> | undefined;

export function getSiteIndex(): Promise<SiteIndexInput> {
  cache ??= buildIndex();
  return cache;
}

export async function siteEntries(): Promise<SiteEntry[]> {
  return [...(await getSiteIndex()).entries];
}

function lastmodOf(entry: SiteEntry): string | undefined {
  const value = entry.updated ?? entry.date;
  if (value === undefined) return undefined;
  const text = value instanceof Date ? value.toISOString() : String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}

export async function sitemapXml(): Promise<string> {
  const index = await getSiteIndex();
  return localizedSitemap(
    index.entries.map((entry) => ({
      path: entry.path,
      locales: entry.locales,
      lastmod: lastmodOf(entry),
      mdTwin: true,
    })),
    SITE_LOCALES,
    { url: site.url, baseLocale: BASE_LOCALE, basePath: site.basePath },
  );
}

export function robotsTxt(): string {
  return robotsText({ sitemapUrl: `${site.url.replace(/\/+$/, "")}/sitemap.xml` });
}

async function feedFor(locale: string, atom: boolean): Promise<string> {
  const entries = await siteEntries();
  const localizedRoot = localizedPath("/", locale, { locales: SITE_LOCALES, baseLocale: BASE_LOCALE });
  const prefix = localizedRoot === "/" ? "" : localizedRoot;
  const localizedEntries =
    locale === BASE_LOCALE
      ? entries
      : entries.map((entry) => ({
          ...entry,
          path: localizedPath(entry.path, locale, { locales: entry.locales, baseLocale: BASE_LOCALE }),
        }));
  const items = feedItems(localizedEntries, { locale, site: site.url });
  const selfUrl = `${site.url.replace(/\/+$/, "")}${prefix}/${atom ? "feed.atom" : "feed.xml"}`;
  const channel = {
    title: site.name,
    link: `${site.url.replace(/\/+$/, "")}${prefix}/`,
    description: site.description,
    language: locale,
    locale,
    selfUrl,
    feedUrl: selfUrl,
  };
  return atom ? atomFeed(channel, items) : rssFeed(channel, items);
}

export function rssXml(locale: string = BASE_LOCALE): Promise<string> {
  return feedFor(locale, false);
}

export function atomXml(locale: string = BASE_LOCALE): Promise<string> {
  return feedFor(locale, true);
}

export async function llmsTxt(): Promise<string> {
  const index = await getSiteIndex();
  return llmsText({
    name: site.name,
    description: site.description,
    url: site.url,
    sections: llmsSectionsFromIndex(index, { locale: BASE_LOCALE }),
  });
}

export async function llmsFullTxt(): Promise<string> {
  const index = await getSiteIndex();
  return llmsFullText({ name: site.name, url: site.url }, index, { locale: BASE_LOCALE });
}

export async function twinList(): Promise<TwinEntry[]> {
  return twinEntries(await getSiteIndex());
}

export function slugForTwin(twin: TwinEntry, ext: ".md" | ".txt"): string {
  const path = ext === ".md" ? twin.md : twin.txt;
  return path.replace(/^\//, "").replace(/\.md$|\.txt$/, "");
}

export async function twinByParam(param: string, ext: ".md" | ".txt", locale?: string): Promise<TwinEntry | undefined> {
  const twins = await twinList();
  if (locale && locale !== BASE_LOCALE) {
    const localized = twins.find((twin) => slugForTwin(twin, ext) === `${locale}/${param}`);
    if (localized) return localized;
    if (param === "index" || param === locale) {
      const root = twins.find((twin) => twin.entry.path === "/" && twin.locale === locale);
      if (root) return root;
    }
  }
  return twins.find((twin) => slugForTwin(twin, ext) === param);
}

export function twinContent(twin: TwinEntry, ext: ".md" | ".txt"): string {
  const input = { site, entry: { ...twin.entry, path: twin.path }, locale: twin.locale };
  return ext === ".md" ? pageMarkdown(input) : pageText(input);
}

const fontDir = dirname(
  createRequire(import.meta.url).resolve("@hmziqrs/brand-core/assets/fonts/onest-latin-400-normal.ttf"),
);
const fontFiles = ["onest-latin-400-normal.ttf", "onest-latin-500-normal.ttf", "onest-latin-600-normal.ttf"].map(
  (name) => join(fontDir, name),
);

function ogCtx(): OgCtx {
  return { Resvg, fontFiles, color, svgPaint };
}

function localizedEntryPaths(entry: SiteEntry): string[] {
  return entry.locales.map((locale) =>
    localizedPath(entry.path, locale, { locales: entry.locales, baseLocale: BASE_LOCALE }),
  );
}

export async function ogPngForPath(pathname?: string | null): Promise<Buffer> {
  const entries = await siteEntries();
  const clean = pathname ? `${pathname.replace(/\/+$/, "")}/` : null;
  const found = clean
    ? entries.find((entry) =>
        localizedEntryPaths(entry).some(
          (path) => path === clean || path.replace(/\/+$/, "") === clean.replace(/\/+$/, ""),
        ),
      )
    : entries.find((entry) => entry.path === "/");
  const card = ogCardFor(
    found
      ? {
          title: found.title,
          description: found.description,
          date: found.date ?? found.updated,
          path: found.path,
          cover: found.cover,
        }
      : pathname
        ? { title: site.name, description: site.description, path: pathname }
        : null,
    site,
  );
  const theme = readTheme(`${paletteCss}\n${systemCss}`).dark;
  return renderOgPng(ogCtx(), theme, site, card);
}

export function ogSlugForPath(pathname: string): string | null {
  const og = ogPathFor(pathname);
  if (og === "/og.png") return null;
  return og.replace(/^\/og\//, "").replace(/\.png$/, "");
}

export async function ogSlugs(): Promise<string[]> {
  const entries = await siteEntries();
  const slugs = entries.flatMap((entry) =>
    localizedEntryPaths(entry).flatMap((path) => {
      const slug = ogSlugForPath(path);
      return slug ? [slug] : [];
    }),
  );
  return [...new Set(slugs)];
}

export function ogPngForSlug(slug: string): Promise<Buffer> {
  return ogPngForPath(`/${slug}`);
}
