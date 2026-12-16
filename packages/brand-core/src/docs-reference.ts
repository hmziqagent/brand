import { localizedPath } from "./i18n/routing.ts";
import { slug } from "./scroll-spy.ts";
import type { TocItem } from "./vocabulary.ts";

export type DocsItem = { html?: string; sub?: DocsItem[]; blocks?: DocsBlock[] };

export type DocsCodeFile = { label: string; lang: string; code: string };

export type DocsTone = "note" | "tip" | "caution" | "danger";

export type DocsBlock =
  | { kind: "p"; html: string }
  | { kind: "h2" | "h3" | "h4"; id: string; text: string }
  | { kind: "code"; files: DocsCodeFile[] }
  | { kind: "list"; ordered: boolean; items: DocsItem[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "aside"; tone: DocsTone; title: string; blocks: DocsBlock[]; mine?: boolean }
  | { kind: "install"; commands: [manager: string, command: string][]; items: string[] }
  | { kind: "quote"; html: string }
  | { kind: "hr" };

export type DocsMenuLink = {
  title: string;
  slug?: string;
  href?: string;
  badge?: string;
  children?: DocsMenuLink[];
  key?: string;
};

export type DocsMenuGroup = {
  group: string | null;
  href?: string;
  badge?: string;
  pages: DocsMenuLink[];
};

export type DocsVersion = { label: string; href: string; current?: boolean };

export type DocsAlternate = { locale: string; slug: string; href: string };

export type DocsTrailCrumb = { label: string; href?: string };

export type DocsNeighbour = { title: string; href: string };

export type DocsNeighboursResult = { prev: DocsNeighbour | undefined; next: DocsNeighbour | undefined };

export type DocsPageData = {
  slug: string;
  translationKey: string;
  locale: string;
  title: string;
  lede?: string;
  groupPath: string[];
  updated?: string;
  reviewed?: string;
  applies?: string;
  edit?: string;
  draft?: boolean;
  badge?: string;
  alternates?: DocsAlternate[];
  key?: string;
  group?: string | null;
  desc?: string;
  blocks?: DocsBlock[];
};

export type DocsSiteData = {
  product: string;
  base: string;
  github: string;
  branch?: string;
  contentDir?: string;
  docsRoot?: string;
  locale: string;
  locales: string[];
  homeHref?: string;
  versions?: DocsVersion[];
  start: string;
  menu: DocsMenuGroup[];
  menus?: Record<string, DocsMenuGroup[]>;
  pages: Record<string, DocsPageData>;
  order: string[];
};

export type DocsLocaleSiteData = DocsSiteData;

export type DocsEntryData = {
  title: string;
  lede?: string;
  desc?: string;
  section?: string;
  updated?: string;
  reviewed?: string;
  applies?: string;
  edit?: string | false;
  draft?: boolean;
  badge?: string;
  translationKey?: string;
  order?: number;
};

export type DocsEntryInput = {
  id: string;
  locale: string;
  slugPath: string;
  filePath: string;
  data: DocsEntryData;
};

export type DocsSiteConfig = {
  product: string;
  base: string;
  github: string;
  branch?: string;
  contentDir: string;
  docsRoot?: string;
  locales: string[];
  groupLabels?: Record<string, string>;
  versions?: DocsVersion[];
};

export type DocsHeading = { id: string; label: string; level: 2 | 3 };

export function docsHeadings(page: DocsPageData, prefix: string): DocsHeading[] {
  return (page.blocks ?? []).flatMap((b) =>
    b.kind === "h2" || b.kind === "h3"
      ? [{ id: `${prefix}-${b.id}`, label: b.text, level: b.kind === "h2" ? (2 as const) : (3 as const) }]
      : [],
  );
}

function trimEdgeSlashes(value: string): string {
  return value
    .trim()
    .replace(/^\.\//, "")
    .replace(/^\/+|\/+$/g, "");
}

function stripDocsIndex(slugValue: string): string {
  let out = trimEdgeSlashes(slugValue);
  while (out === "index" || out.endsWith("/index")) out = out === "index" ? "" : out.slice(0, -6);
  return out;
}

function titleizeSegment(segment: string): string {
  return segment
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

function normalizeDocsRoot(root: string | undefined): string {
  const raw = (root ?? "").trim();
  if (!raw) return "/docs";
  const trimmed = raw.replace(/\/+$/, "");
  if (!trimmed) return "/";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function siteLocales(site: { locale?: string; locales?: readonly string[] }): string[] {
  const locales = [...(site.locales ?? [])].filter(Boolean);
  return locales.length ? locales : [site.locale ?? "en"];
}

function pageSlug(page: DocsPageData): string {
  return stripDocsIndex(page.slug ?? page.translationKey ?? page.key ?? "");
}

function pageTranslationKey(page: DocsPageData): string {
  return page.translationKey ?? pageSlug(page);
}

function pageLocale(site: DocsSiteData, page?: DocsPageData): string {
  return page?.locale ?? site.locale ?? "en";
}

function findDocsPage(site: DocsSiteData, locale: string, slugValue: string): DocsPageData | undefined {
  const wanted = stripDocsIndex(slugValue);
  const keys = [`${locale}/${wanted}`, wanted, `${locale}/${slugValue}`, slugValue];
  for (const key of keys) {
    const page = site.pages[key];
    if (page && (!page.locale || page.locale === locale)) return page;
  }
  const pages = Object.values(site.pages);
  return (
    pages.find((page) => (!page.locale || page.locale === locale) && pageSlug(page) === wanted) ??
    pages.find((page) => (!page.locale || page.locale === locale) && pageTranslationKey(page) === wanted)
  );
}

function findPageByTranslationKey(
  site: DocsSiteData,
  locale: string,
  translationKey: string,
): DocsPageData | undefined {
  const pages = Object.values(site.pages);
  return (
    pages.find((page) => page.locale === locale && pageTranslationKey(page) === translationKey) ??
    pages.find((page) => !page.locale && pageTranslationKey(page) === translationKey)
  );
}

function resolveOrderPage(site: DocsSiteData, entry: string, locale: string): DocsPageData | undefined {
  const direct = site.pages[entry];
  if (direct && (!direct.locale || direct.locale === locale)) return direct;
  return findPageByTranslationKey(site, locale, entry) ?? findDocsPage(site, locale, entry);
}

export function docsHref(
  site: Pick<DocsSiteData, "docsRoot" | "locale" | "locales">,
  locale: string,
  slugValue: string,
): string {
  const locales = siteLocales(site);
  const baseLocale = locales[0] ?? site.locale ?? "en";
  const root = normalizeDocsRoot(site.docsRoot);
  const clean = stripDocsIndex(slugValue);
  const path = root === "/" ? (clean ? `/${clean}` : "/") : clean ? `${root}/${clean}` : root;
  return localizedPath(path, locale, { locales, baseLocale });
}

export function docsTrail(site: DocsSiteData, page: DocsPageData): DocsTrailCrumb[] {
  const locale = pageLocale(site, page);
  const derived = pageSlug(page).split("/").filter(Boolean).slice(0, -1);
  const segments = (page.groupPath ?? derived).flatMap((entry) => entry.split("/").filter(Boolean));
  const crumbs: DocsTrailCrumb[] = [];
  for (let i = 1; i <= segments.length; i++) {
    const segment = segments[i - 1] ?? "";
    const path = segments.slice(0, i).join("/");
    const found = findDocsPage(site, locale, path) ?? findDocsPage(site, locale, `${path}/index`);
    const indexPage = found?.draft ? undefined : found;
    crumbs.push({
      label: indexPage?.title ?? titleizeSegment(segment),
      ...(indexPage ? { href: docsHref(site, locale, pageSlug(indexPage) || path) } : {}),
    });
  }
  return crumbs;
}

function stripInlineMarkdown(label: string): string {
  let out = label.trim();
  for (let i = 0; i < 4; i++) {
    const next = out
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1")
      .replace(/(`+)(.+?)\1/g, "$2")
      .replace(/(\*\*|__)(.+?)\1/g, "$2")
      .replace(/~~(.+?)~~/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\b_([^_]+)_\b/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/\\([\\`*{}[\]()#+\-.!_>~|])/g, "$1");
    if (next === out) break;
    out = next;
  }
  return out.replace(/\s+/g, " ").trim();
}

function docsTocId(
  label: string,
  locale: string | undefined,
  seen: Map<string, number>,
  used: ReadonlySet<string>,
): string | undefined {
  const base = slug(label, locale);
  if (!base) return undefined;
  let nth = seen.get(base) ?? 0;
  let id = nth === 0 ? base : `${base}-${nth}`;
  while (used.has(id)) {
    nth = nth === 0 ? 1 : nth + 1;
    id = `${base}-${nth}`;
  }
  seen.set(base, nth + 1);
  return id;
}

export function docsTocFromMarkdown(body: string, locale?: string): TocItem[] {
  const lines = body.replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, "").split(/\r?\n/);
  const items: TocItem[] = [];
  const seen = new Map<string, number>();
  const used = new Set<string>();
  let fence: string | undefined;
  for (const line of lines) {
    const stripped = line.replace(/^\s{0,3}/, "");
    if (!fence && (stripped.startsWith("```") || stripped.startsWith("~~~"))) {
      fence = stripped.charAt(0);
      continue;
    }
    if (fence) {
      if (stripped.startsWith(fence.repeat(3))) fence = undefined;
      continue;
    }
    const match = /^(#{2,3})[ \t]+(.+?)[ \t]*$/.exec(line);
    if (!match?.[1] || match[2] === undefined) continue;
    const label = stripInlineMarkdown(match[2].replace(/\s+#+\s*$/, ""));
    if (!label) continue;
    const id = docsTocId(label, locale, seen, used);
    if (!id) continue;
    used.add(id);
    items.push({ id, label, depth: match[1].length === 2 ? 2 : 3 });
  }
  return items;
}
export function docsNeighbours(
  site: DocsSiteData,
  key: string,
): { prev: DocsPageData | undefined; next: DocsPageData | undefined };
export function docsNeighbours(site: DocsSiteData, page: DocsPageData): DocsNeighboursResult;
export function docsNeighbours(
  site: DocsSiteData,
  keyOrPage: string | DocsPageData,
): { prev: DocsPageData | DocsNeighbour | undefined; next: DocsPageData | DocsNeighbour | undefined } {
  const currentPage =
    typeof keyOrPage === "string"
      ? (site.pages[keyOrPage] ?? findDocsPage(site, site.locale ?? "en", keyOrPage))
      : keyOrPage;
  const locale = pageLocale(site, currentPage);
  let index = site.order.indexOf(typeof keyOrPage === "string" ? keyOrPage : pageTranslationKey(keyOrPage));
  if (index < 0 && currentPage) index = site.order.indexOf(pageTranslationKey(currentPage));
  if (index < 0 && typeof keyOrPage === "string") {
    const found = findDocsPage(site, locale, keyOrPage);
    if (found) index = site.order.indexOf(pageTranslationKey(found));
  }
  const neighbourAt = (direction: 1 | -1): DocsPageData | undefined => {
    for (let i = index + direction; i >= 0 && i < site.order.length; i += direction) {
      const entry = site.order[i];
      if (entry === undefined) continue;
      const page = resolveOrderPage(site, entry, locale);
      if (page && !page.draft) return page;
    }
    return undefined;
  };
  const prevPage = index > 0 ? neighbourAt(-1) : undefined;
  const nextPage = index >= 0 ? neighbourAt(1) : undefined;
  if (typeof keyOrPage === "string") return { prev: prevPage, next: nextPage };
  const toNeighbour = (page: DocsPageData | undefined): DocsNeighbour | undefined =>
    page ? { title: page.title, href: docsHref(site, locale, pageSlug(page)) } : undefined;
  return { prev: toNeighbour(prevPage), next: toNeighbour(nextPage) };
}

export function docsNeighboursV2(site: DocsSiteData, page: DocsPageData): DocsNeighboursResult {
  return docsNeighbours(site, page);
}

type DocsEntryMeta = { order?: number; section?: string; slugPath: string; index: number };

type DocsBuilderContext = {
  github: string;
  branch: string;
  contentDir: string;
  docsRoot: string;
  locales: string[];
  allLocales: string[];
  baseLocale: string;
  hrefSite: Pick<DocsSiteData, "docsRoot" | "locale" | "locales">;
};

function docsRecordKey(page: DocsPageData): string {
  return `${page.locale}/${page.slug}`;
}

function metaForPage(metaByKey: ReadonlyMap<string, DocsEntryMeta>, page: DocsPageData): DocsEntryMeta | undefined {
  return metaByKey.get(docsRecordKey(page));
}

function docsBuilderContext(entries: DocsEntryInput[], config: DocsSiteConfig): DocsBuilderContext {
  const configuredLocales = [...new Set(config.locales.map((locale) => locale.trim()).filter(Boolean))];
  const extraLocales: string[] = [];
  for (const entry of entries) {
    const locale = entry.locale.trim();
    if (locale && !configuredLocales.includes(locale) && !extraLocales.includes(locale)) extraLocales.push(locale);
  }
  const locales = configuredLocales.length ? configuredLocales : ["en"];
  const allLocales = [...locales, ...extraLocales];
  const baseLocale = locales[0] ?? "en";
  const docsRoot = normalizeDocsRoot(config.docsRoot);
  return {
    github: config.github.trim().replace(/\/+$/, ""),
    branch: trimEdgeSlashes(config.branch ?? "") || "main",
    contentDir: trimEdgeSlashes(config.contentDir),
    docsRoot,
    locales,
    allLocales,
    baseLocale,
    hrefSite: { docsRoot, locale: baseLocale, locales: allLocales },
  };
}

function docsEditUrl(entry: DocsEntryInput, context: DocsBuilderContext): string | undefined {
  if (typeof entry.data.edit === "string" && entry.data.edit) return entry.data.edit;
  if (entry.data.edit === false) return undefined;
  const filePath = trimEdgeSlashes(entry.filePath);
  return context.github && context.contentDir && filePath
    ? `${context.github}/edit/${context.branch}/${context.contentDir}/${filePath}`
    : undefined;
}

function docsPageFromEntry(entry: DocsEntryInput, index: number, context: DocsBuilderContext) {
  const locale = entry.locale.trim() || context.baseLocale;
  const slugValue = stripDocsIndex(entry.slugPath);
  const recordKey = `${locale}/${slugValue}`;
  const translationKey =
    entry.data.translationKey === undefined ? slugValue : trimEdgeSlashes(entry.data.translationKey);
  const lede = entry.data.lede ?? entry.data.desc;
  const edit = docsEditUrl(entry, context);
  const page: DocsPageData = {
    slug: slugValue,
    translationKey,
    locale,
    title: entry.data.title,
    ...(lede ? { lede, desc: lede } : {}),
    groupPath: slugValue ? slugValue.split("/").filter(Boolean).slice(0, -1) : [],
    ...(entry.data.updated ? { updated: entry.data.updated } : {}),
    ...(entry.data.reviewed ? { reviewed: entry.data.reviewed } : {}),
    ...(entry.data.applies ? { applies: entry.data.applies } : {}),
    ...(edit ? { edit } : {}),
    ...(entry.data.draft ? { draft: true } : {}),
    ...(entry.data.badge ? { badge: entry.data.badge } : {}),
    alternates: [],
    key: recordKey,
    group: null,
    blocks: [],
  };
  return {
    recordKey,
    page,
    meta: {
      order: entry.data.order,
      section: entry.data.section,
      slugPath: trimEdgeSlashes(entry.slugPath),
      index,
    },
  };
}

function docsPagesFromEntries(entries: DocsEntryInput[], context: DocsBuilderContext) {
  const pages: Record<string, DocsPageData> = {};
  const metaByKey = new Map<string, DocsEntryMeta>();
  entries.forEach((entry, index) => {
    const { recordKey, page, meta } = docsPageFromEntry(entry, index, context);
    pages[recordKey] = page;
    metaByKey.set(recordKey, meta);
  });
  return { pages, metaByKey };
}

function docsOrder(
  pages: Record<string, DocsPageData>,
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
  locale: string,
): string[] {
  type OrderStats = { minOrder: number; slugPath: string; index: number };
  const statsByKey = new Map<string, OrderStats>();
  for (const page of Object.values(pages)) {
    if (page.draft) continue;
    const meta = metaForPage(metaByKey, page);
    const existing = statsByKey.get(page.translationKey);
    const slugPath = meta?.slugPath ?? page.slug;
    const index = meta?.index ?? 0;
    if (!existing) {
      statsByKey.set(page.translationKey, {
        minOrder: meta?.order ?? Number.POSITIVE_INFINITY,
        slugPath,
        index,
      });
    } else {
      existing.minOrder = Math.min(existing.minOrder, meta?.order ?? Number.POSITIVE_INFINITY);
      if (slugPath < existing.slugPath) existing.slugPath = slugPath;
      existing.index = Math.min(existing.index, index);
    }
  }
  return [...statsByKey.entries()]
    .sort((a, b) => {
      const [aKey, aStats] = a;
      const [bKey, bStats] = b;
      if (aStats.minOrder !== bStats.minOrder) return aStats.minOrder - bStats.minOrder;
      if (aStats.slugPath !== bStats.slugPath) return aStats.slugPath.localeCompare(bStats.slugPath, locale);
      if (aStats.index !== bStats.index) return aStats.index - bStats.index;
      return aKey.localeCompare(bKey, locale);
    })
    .map(([key]) => key);
}

function docsPageComparator(
  order: readonly string[],
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
  locale: string,
): (a: DocsPageData, b: DocsPageData) => number {
  const orderIndex = new Map(order.map((key, index) => [key, index] as const));
  return (a, b) => {
    const aIndex = orderIndex.get(a.translationKey);
    const bIndex = orderIndex.get(b.translationKey);
    if (aIndex !== undefined && bIndex !== undefined && aIndex !== bIndex) return aIndex - bIndex;
    const aMeta = metaForPage(metaByKey, a);
    const bMeta = metaForPage(metaByKey, b);
    const aPath = aMeta?.slugPath ?? a.slug;
    const bPath = bMeta?.slugPath ?? b.slug;
    if (aPath !== bPath) return aPath.localeCompare(bPath, locale);
    if (a.slug !== b.slug) return a.slug.localeCompare(b.slug, locale);
    return (aMeta?.index ?? 0) - (bMeta?.index ?? 0);
  };
}

function livePagesByLocale(
  pages: Record<string, DocsPageData>,
  allLocales: readonly string[],
  order: readonly string[],
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
): Map<string, DocsPageData[]> {
  const result = new Map<string, DocsPageData[]>();
  for (const locale of allLocales) {
    result.set(
      locale,
      Object.values(pages)
        .filter((page) => page.locale === locale && !page.draft)
        .sort(docsPageComparator(order, metaByKey, locale)),
    );
  }
  return result;
}

function livePagesByTranslation(pages: Record<string, DocsPageData>): Map<string, DocsPageData> {
  const result = new Map<string, DocsPageData>();
  for (const page of Object.values(pages)) {
    if (!page.draft) result.set(`${page.translationKey}\u0000${page.locale}`, page);
  }
  return result;
}

function applyDocsAlternates(
  pages: Record<string, DocsPageData>,
  allLocales: readonly string[],
  hrefSite: Pick<DocsSiteData, "docsRoot" | "locale" | "locales">,
): Map<string, DocsPageData> {
  const live = livePagesByTranslation(pages);
  for (const page of Object.values(pages)) {
    page.alternates = allLocales.flatMap((locale) => {
      const alternate = live.get(`${page.translationKey}\u0000${locale}`);
      return alternate
        ? [
            {
              locale: alternate.locale,
              slug: alternate.slug,
              href: docsHref(hrefSite, alternate.locale, alternate.slug),
            },
          ]
        : [];
    });
  }
  return live;
}

function docsGroupKey(
  page: DocsPageData,
  slugs: ReadonlySet<string>,
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
): string {
  const section = metaForPage(metaByKey, page)?.section;
  if (!page.slug) return section ? `section:${section}` : "__root__";
  const segments = page.slug.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (segments.length > 1) return first;
  const isFolderIndex = (metaForPage(metaByKey, page)?.slugPath ?? "").endsWith("/index");
  if (isFolderIndex || [...slugs].some((slugValue) => slugValue.startsWith(`${first}/`))) return first;
  return section ? `section:${section}` : "__root__";
}

function docsGroupLabel(
  groupKey: string,
  groupPages: readonly DocsPageData[],
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
  groupLabels: Record<string, string> | undefined,
): string | null {
  if (groupKey.startsWith("section:")) return groupKey.slice("section:".length);
  if (groupKey === "__root__") return null;
  const indexPage = groupPages.find((page) => page.slug === groupKey);
  const indexSection = indexPage ? metaForPage(metaByKey, indexPage)?.section : undefined;
  const section = groupPages.map((page) => metaForPage(metaByKey, page)?.section).find((value) => value !== undefined);
  return indexSection ?? section ?? groupLabels?.[groupKey] ?? titleizeSegment(groupKey);
}

function applyDocsPageGroups(
  pages: Record<string, DocsPageData>,
  liveByLocale: ReadonlyMap<string, DocsPageData[]>,
  allLocales: readonly string[],
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
  groupLabels: Record<string, string> | undefined,
): Map<string, string | null> {
  const labels = new Map<string, string | null>();
  for (const locale of allLocales) {
    const localePages = liveByLocale.get(locale) ?? [];
    const slugs = new Set(localePages.map((page) => page.slug));
    const buckets = new Map<string, DocsPageData[]>();
    for (const page of localePages) {
      const groupKey = docsGroupKey(page, slugs, metaByKey);
      const bucket = buckets.get(groupKey) ?? [];
      bucket.push(page);
      buckets.set(groupKey, bucket);
    }
    for (const [groupKey, bucket] of buckets) {
      labels.set(`${locale}\u0000${groupKey}`, docsGroupLabel(groupKey, bucket, metaByKey, groupLabels));
    }
  }
  for (const page of Object.values(pages)) {
    const slugs = new Set((liveByLocale.get(page.locale) ?? []).map((entry) => entry.slug));
    const groupKey = docsGroupKey(page, slugs, metaByKey);
    page.group =
      labels.get(`${page.locale}\u0000${groupKey}`) ?? docsGroupLabel(groupKey, [page], metaByKey, groupLabels);
  }
  return labels;
}

function docsMenuLink(
  page: DocsPageData,
  locale: string,
  hrefSite: Pick<DocsSiteData, "docsRoot" | "locale" | "locales">,
  children: readonly DocsPageData[] = [],
): DocsMenuLink {
  return {
    title: page.title,
    slug: page.slug,
    href: docsHref(hrefSite, locale, page.slug),
    ...(page.badge ? { badge: page.badge } : {}),
    ...(children.length ? { children: children.map((child) => docsMenuLink(child, locale, hrefSite)) } : {}),
  };
}

function docsMenuForLocale(
  locale: string,
  localePages: readonly DocsPageData[],
  metaByKey: ReadonlyMap<string, DocsEntryMeta>,
  labels: ReadonlyMap<string, string | null>,
  hrefSite: Pick<DocsSiteData, "docsRoot" | "locale" | "locales">,
): DocsMenuGroup[] {
  const slugs = new Set(localePages.map((page) => page.slug));
  const pageBySlug = new Map(localePages.map((page) => [page.slug, page] as const));
  const childrenByTop = new Map<string, DocsPageData[]>();
  const topPages: DocsPageData[] = [];
  for (const page of localePages) {
    const segments = page.slug.split("/").filter(Boolean);
    let topSlug: string | undefined;
    for (let i = 1; i < segments.length; i++) {
      const ancestor = segments.slice(0, i).join("/");
      if (pageBySlug.has(ancestor)) {
        topSlug = ancestor;
        break;
      }
    }
    if (topSlug && topSlug !== page.slug) {
      const children = childrenByTop.get(topSlug) ?? [];
      children.push(page);
      childrenByTop.set(topSlug, children);
    } else {
      topPages.push(page);
    }
  }
  const groups = new Map<string, DocsMenuGroup>();
  for (const page of topPages) {
    const groupKey = docsGroupKey(page, slugs, metaByKey);
    const existing = groups.get(groupKey);
    const link = docsMenuLink(page, locale, hrefSite, childrenByTop.get(page.slug) ?? []);
    if (existing) existing.pages.push(link);
    else {
      groups.set(groupKey, {
        group: labels.get(`${locale}\u0000${groupKey}`) ?? docsGroupLabel(groupKey, [page], metaByKey, undefined),
        pages: [link],
      });
    }
  }
  return [...groups.values()];
}

export function docsSiteFromEntries(entries: DocsEntryInput[], config: DocsSiteConfig): DocsSiteData {
  const context = docsBuilderContext(entries, config);
  const { pages, metaByKey } = docsPagesFromEntries(entries, context);
  const order = docsOrder(pages, metaByKey, context.baseLocale);
  const liveByTranslation = applyDocsAlternates(pages, context.allLocales, context.hrefSite);
  const liveByLocale = livePagesByLocale(pages, context.allLocales, order, metaByKey);
  const labels = applyDocsPageGroups(pages, liveByLocale, context.allLocales, metaByKey, config.groupLabels);
  const menus: Record<string, DocsMenuGroup[]> = {};
  for (const locale of context.allLocales) {
    menus[locale] = docsMenuForLocale(locale, liveByLocale.get(locale) ?? [], metaByKey, labels, context.hrefSite);
  }
  const startPage =
    order.map((key) => liveByTranslation.get(`${key}\u0000${context.baseLocale}`)).find((page) => page !== undefined) ??
    context.allLocales
      .flatMap((locale) => order.map((key) => liveByTranslation.get(`${key}\u0000${locale}`)))
      .find((page) => page !== undefined);
  return {
    product: config.product,
    base: config.base.trim().replace(/\/+$/, ""),
    github: context.github,
    ...(config.branch ? { branch: context.branch } : {}),
    ...(context.contentDir ? { contentDir: context.contentDir } : {}),
    docsRoot: context.docsRoot,
    locale: context.baseLocale,
    locales: [...context.locales],
    ...(config.versions ? { versions: config.versions.map((version) => ({ ...version })) } : {}),
    start: startPage?.slug ?? "",
    menu: menus[context.baseLocale] ?? [],
    menus,
    pages,
    order,
  };
}
export function docsForLocale(site: DocsSiteData, locale: string): DocsSiteData {
  const menu = site.menus?.[locale] ?? site.menu;
  const pages: Record<string, DocsPageData> = {};
  for (const page of Object.values(site.pages)) {
    if (page.locale === locale) pages[pageSlug(page)] = page;
  }
  if (!Object.keys(pages).length) return { ...site, locale, menu };
  return { ...site, locale, menu, pages };
}

export function docsLinker(site: DocsSiteData, here: string, prefix: string) {
  const go = (key: string, anchor?: string) => `${here}#~${key}${anchor ? `~${prefix}-${anchor}` : ""}`;
  const resolve = (href: string): { href: string; external: boolean } => {
    if (href.startsWith("#")) return { href: `#${prefix}-${href.slice(1)}`, external: false };
    const m = href.match(/^\/docs\/?([^#]*?)\/?(?:#(.*))?$/);
    if (m) {
      const rawKey = m[1] ?? "";
      const key = rawKey || "index";
      if (site.pages[key]) return { href: go(key, m[2]), external: false };
      const wanted = stripDocsIndex(key);
      const entry = Object.entries(site.pages).find(
        ([, page]) =>
          !page.draft &&
          (pageSlug(page) === wanted || pageTranslationKey(page) === wanted || pageTranslationKey(page) === key),
      );
      if (entry?.[1]) return { href: go(entry[1].key ?? entry[0], m[2]), external: false };
    }
    if (href.startsWith("/")) return { href: site.base + href, external: true };
    return { href, external: /^https?:/.test(href) };
  };
  const html = (s: string) =>
    s.replace(/<a href="([^"]*)">/g, (_, h: string) => {
      const r = resolve(h.replace(/&amp;/g, "&"));
      return r.external ? `<a href="${r.href}" target="_blank" rel="noreferrer">` : `<a href="${r.href}">`;
    });
  return { go, resolve, html };
}

export function docsJump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
}

const plainClick = (event: MouseEvent) =>
  !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function panelHref(href: string, here: string): string | undefined {
  if (!href.startsWith(`${here}#~`)) return undefined;
  return href.slice(here.length + 2);
}

function sectionHref(href: string): string | undefined {
  if (!href.startsWith("#") || href.startsWith("#/")) return undefined;
  return decodeURIComponent(href.slice(1));
}

export function docsFollow(event: MouseEvent, here: string, open: (key: string, anchor?: string) => void) {
  if (!plainClick(event)) return;
  const a = (event.target as Element | null)?.closest?.("a");
  const href = a?.getAttribute("href");
  if (!a || !href || a.target === "_blank") return;
  const panel = panelHref(href, here);
  if (panel !== undefined) {
    event.preventDefault();
    const [key = "", anchor] = panel.split("~");
    open(key, anchor);
    return;
  }
  const section = sectionHref(href);
  if (section !== undefined) {
    event.preventDefault();
    docsJump(section);
  }
}

const docTones: Record<string, DocsTone> = {
  NOTE: "note",
  IMPORTANT: "note",
  TIP: "tip",
  WARNING: "caution",
  CAUTION: "danger",
};
const docLanguages = new Set(["bash", "css", "json", "python", "rust", "svelte", "toml", "typescript", "text"]);
const docAliases: Record<string, string> = {
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  py: "python",
  rs: "rust",
  txt: "text",
};
const bulletLine = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function docsInline(text: string): string {
  const codes: string[] = [];
  let out = escapeHtml(text).replace(
    /`([^`]+)`/g,
    (_, code: string) => `\uE000${codes.push(`<code>${code}</code>`) - 1}\uE000`,
  );
  out = out
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return out.replace(/\uE000(\d+)\uE000/g, (_, index: string) => codes[Number(index)] ?? "");
}

function docCells(row: string) {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

function docListItem(lines: string[]): DocsBlock {
  const ordered = /^\s*\d+\./.test(lines[0] ?? "");
  const items: DocsItem[] = [];
  for (const line of lines) {
    const match = bulletLine.exec(line);
    if (!match) continue;
    const indent = match[1] ?? "";
    const body = match[3] ?? "";
    const last = items[items.length - 1];
    if (indent.length >= 2 && last) (last.sub ??= []).push({ html: docsInline(body) });
    else items.push({ html: docsInline(body) });
  }
  return { kind: "list", ordered, items };
}

type DocState = { lines: string[]; index: number; blocks: DocsBlock[] };

const lineAt = (state: DocState, offset = 0): string => state.lines[state.index + offset] ?? "";

function readFence(state: DocState): boolean {
  const fence = /^```(\S*)\s*(.*)$/.exec(lineAt(state));
  if (!fence) return false;
  const body: string[] = [];
  for (state.index++; state.index < state.lines.length && !lineAt(state).startsWith("```"); state.index++)
    body.push(lineAt(state));
  state.index++;
  const rawLang = fence[1] ?? "";
  const lang = docAliases[rawLang] ?? rawLang;
  const title = /title="([^"]*)"/.exec(fence[2] ?? "")?.[1];
  const known = docLanguages.has(lang) ? lang : "text";
  state.blocks.push({ kind: "code", files: [{ label: title ?? "", lang: known, code: body.join("\n") }] });
  return true;
}

function readHeading(state: DocState): boolean {
  const heading = /^(#{2,4})\s+(.+?)\s*$/.exec(lineAt(state));
  if (!heading?.[1] || heading[2] === undefined) return false;
  const text = heading[2].replace(/`([^`]*)`/g, "$1");
  state.blocks.push({ kind: `h${heading[1].length}` as "h2" | "h3" | "h4", id: slug(text), text });
  state.index++;
  return true;
}

function readRule(state: DocState): boolean {
  if (!/^---+\s*$/.test(lineAt(state))) return false;
  state.blocks.push({ kind: "hr" });
  state.index++;
  return true;
}

function readQuote(state: DocState): boolean {
  const { lines } = state;
  if (!lineAt(state).startsWith(">")) return false;
  const quote: string[] = [];
  for (; state.index < lines.length && lineAt(state).startsWith(">"); state.index++)
    quote.push(lineAt(state).replace(/^>\s?/, ""));
  const head = /^\[!(\w+)\]\s*(.*)$/.exec(quote[0] ?? "");
  const type = head?.[1]?.toUpperCase();
  const tone = type ? docTones[type] : undefined;
  if (!head || !type || !tone) {
    state.blocks.push({ kind: "quote", html: docsInline(quote.join(" ")) });
    return true;
  }
  const customTitle = head[2] ?? "";
  const title = customTitle || type.slice(0, 1) + type.slice(1).toLowerCase();
  state.blocks.push({ kind: "aside", tone, title, blocks: docsBlocks(quote.slice(1).join("\n")) });
  return true;
}

function readTable(state: DocState): boolean {
  const { lines } = state;
  const line = lineAt(state);
  if (!line.includes("|") || !/^\s*\|?\s*:?-{3,}/.test(lineAt(state, 1))) return false;
  const head = docCells(line).map(docsInline);
  const rows: string[][] = [];
  for (state.index += 2; state.index < lines.length && lineAt(state).includes("|"); state.index++)
    rows.push(docCells(lineAt(state)).map(docsInline));
  state.blocks.push({ kind: "table", head, rows });
  return true;
}

function readList(state: DocState): boolean {
  const { lines } = state;
  if (!bulletLine.test(lineAt(state))) return false;
  const group: string[] = [];
  for (
    ;
    state.index < lines.length && (bulletLine.test(lineAt(state)) || (group.length && /^\s+\S/.test(lineAt(state))));
    state.index++
  )
    group.push(lineAt(state));
  state.blocks.push(docListItem(group));
  return true;
}

function readParagraph(state: DocState): void {
  const { lines } = state;
  const para: string[] = [];
  for (
    ;
    state.index < lines.length &&
    lineAt(state).trim() &&
    !/^(```|#{2,4}\s|>|---+\s*$)/.test(lineAt(state)) &&
    !bulletLine.test(lineAt(state));
    state.index++
  )
    para.push(lineAt(state).trim());
  state.blocks.push({ kind: "p", html: docsInline(para.join(" ")) });
}

const docReaders = [readFence, readHeading, readRule, readQuote, readTable, readList];

/** @deprecated use the markdown pipeline that produces DocsBlock[] */
export function docsBlocks(markdown: string): DocsBlock[] {
  const state: DocState = { lines: markdown.replace(/^---\n[\s\S]*?\n---\n/, "").split("\n"), index: 0, blocks: [] };
  while (state.index < state.lines.length) {
    if (!lineAt(state).trim()) {
      state.index++;
      continue;
    }
    if (!docReaders.some((read) => read(state))) readParagraph(state);
  }
  return state.blocks;
}
