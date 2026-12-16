import { toHex } from "./color.ts";
import { themeColor } from "./palette.ts";
import { absoluteUrl, joinBase } from "./paths.ts";
import { serializeJsonLd } from "./structured-data.ts";

export interface HeadImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  type?: string;
}

export type HeadFeedKind = "rss" | "atom" | "json" | "markdown" | "text";
export interface HeadFeed {
  href: string;
  kind: HeadFeedKind;
  title?: string;
}

export type HeadDate = Date | string;
export type HeadTwitter = { site?: string; creator?: string };

export interface HeadPage {
  title: string;
  shareTitle?: string;
  description?: string;
  canonical?: string | false;
  type?: "website" | "article" | "profile";
  published?: HeadDate;
  modified?: HeadDate;
  authors?: readonly string[];
  section?: string;
  tags?: readonly string[];
  image?: HeadImage | false;
  xImage?: HeadImage | false;
  card?: "summary" | "summary_large_image";
  noindex?: boolean;
  robots?: string;
  locale?: string;
  twitter?: HeadTwitter | false;
  feeds?: readonly HeadFeed[] | false;
  twins?: { md?: string; txt?: string } | false;
  sitemap?: boolean;
  structuredData?: object | readonly object[];
}

export interface HeadSite {
  name: string;
  description?: string;
  locale?: string;
  twitter?: HeadTwitter;
  og?: { image?: HeadImage; xImage?: HeadImage };
  feeds?: readonly HeadFeed[];
  sitemap?: string | false;
}

export interface HeadContext {
  origin: string;
  base: string;
  pathname: string;
  colors: { dark: string; light: string };
  icons: { light: boolean } | false;
}

export type HeadTag = { tag: "meta" | "link"; attrs: Record<string, string> };
export interface HeadResult {
  title: string;
  tags: HeadTag[];
  jsonLd: string[];
}

const DEFAULT_ROBOTS = "index, follow, max-image-preview:large";
const NOINDEX_ROBOTS = "noindex, nofollow";
const feedTypes: Record<HeadFeedKind, string> = {
  rss: "application/rss+xml",
  atom: "application/atom+xml",
  json: "application/feed+json",
  markdown: "text/markdown",
  text: "text/plain",
};

export function themeColors(themeCss: string): { dark: string; light: string } {
  return {
    dark: toHex(themeColor(themeCss, "--background", "dark").rgb),
    light: toHex(themeColor(themeCss, "--background", "light").rgb),
  };
}

export function twitterHandle(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  let v = value.trim();
  if (/[/]/.test(v) || /^(?:https?:)?\/\//i.test(v) || /^(?:www\.)?(?:x|twitter)\.com\b/i.test(v)) {
    v = v.replace(/^[a-z][a-z\d+.-]*:\/\//i, "").replace(/^\/\//, "");
    const slash = v.indexOf("/");
    v = slash === -1 ? "" : v.slice(slash + 1);
  }
  v = (v.split(/[/?#]/)[0] ?? "").replace(/^@/, "").trim();
  return v ? `@${v}` : undefined;
}

const imageTypes: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  svg: "image/svg+xml",
};

export function imageType(src: string): string | undefined {
  const ext = (src.split(/[?#]/)[0] ?? "").match(/\.([a-z\d]+)$/i);
  return ext?.[1] ? imageTypes[ext[1].toLowerCase()] : undefined;
}

export function feedList(
  feeds: { rss?: string; atom?: string; json?: string; markdown?: string; text?: string; title?: string } | undefined,
): HeadFeed[] {
  if (!feeds) return [];
  const out: HeadFeed[] = [];
  for (const kind of ["rss", "atom", "json", "markdown", "text"] as const) {
    const href = feeds[kind];
    if (href) out.push({ href, kind, ...(feeds.title ? { title: feeds.title } : {}) });
  }
  return out;
}

function isoDate(input: HeadDate): string {
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? String(input) : date.toISOString();
}

type Absolute = (path: string) => string;

function resolveImage(
  image: HeadImage | false | undefined,
  sourced: "page" | "site",
  fromPage: Absolute,
  fromSite: Absolute,
) {
  if (!image) return undefined;
  return { ...image, src: sourced === "page" ? fromPage(image.src) : fromSite(image.src) };
}

function pageImage(page: HeadPage, site: HeadSite, fromPage: Absolute, fromSite: Absolute) {
  if (page.image === undefined) return resolveImage(site.og?.image, "site", fromPage, fromSite);
  return resolveImage(page.image, "page", fromPage, fromSite);
}

function xImageFor(page: HeadPage, site: HeadSite, fromPage: Absolute, fromSite: Absolute) {
  if (page.xImage !== undefined) return resolveImage(page.xImage, "page", fromPage, fromSite);
  if (page.image !== undefined) return resolveImage(page.image, "page", fromPage, fromSite);
  return resolveImage(site.og?.xImage ?? site.og?.image, "site", fromPage, fromSite);
}

function iconLinks(ctx: HeadContext, based: Absolute, link: (attrs: Record<string, string>) => void) {
  if (!ctx.icons) return;
  const svg = based("/favicon.svg");
  link(
    ctx.icons.light
      ? {
          rel: "icon",
          href: svg,
          type: "image/svg+xml",
          "data-theme-favicon": "",
          "data-dark": svg,
          "data-light": based("/favicon-light.svg"),
        }
      : { rel: "icon", href: svg, type: "image/svg+xml" },
  );
  link({ rel: "icon", href: based("/favicon.ico"), sizes: "32x32" });
  link({ rel: "apple-touch-icon", href: based("/apple-touch-icon.png") });
  link({ rel: "manifest", href: based("/site.webmanifest") });
}

function articleHead(page: HeadPage, property: (prop: string, content: string | undefined) => void) {
  if (page.published) property("article:published_time", isoDate(page.published));
  if (page.modified) property("article:modified_time", isoDate(page.modified));
  for (const author of page.authors ?? []) property("article:author", author);
  property("article:section", page.section);
  for (const tag of page.tags ?? []) property("article:tag", tag);
}

function feedLinks(page: HeadPage, site: HeadSite, fromPage: Absolute, fromSite: Absolute) {
  if (page.feeds === false) return [];
  if (page.feeds) return page.feeds.map((feed) => ({ ...feed, href: fromPage(feed.href) }));
  return (site.feeds ?? []).map((feed) => ({ ...feed, href: fromSite(feed.href) }));
}

function twinLinks(page: HeadPage, fromPage: Absolute): HeadTag[] {
  if (!page.twins) return [];
  const out: HeadTag[] = [];
  if (page.twins.md)
    out.push({ tag: "link", attrs: { rel: "alternate", type: "text/markdown", href: fromPage(page.twins.md) } });
  if (page.twins.txt)
    out.push({ tag: "link", attrs: { rel: "alternate", type: "text/plain", href: fromPage(page.twins.txt) } });
  return out;
}

function sitemapHref(page: HeadPage, site: HeadSite, fromSite: Absolute): string | undefined {
  if (page.sitemap === false) return undefined;
  if (site.sitemap === false && page.sitemap !== true) return undefined;
  const raw = typeof site.sitemap === "string" ? site.sitemap : page.sitemap === true ? "/sitemap.xml" : undefined;
  return raw ? fromSite(raw) : undefined;
}

const pick = <T>(value: T | null | undefined, fallback: T): T => value ?? fallback;

function namedTag(tags: HeadTag[], name: string, content: string | undefined) {
  if (content) tags.push({ tag: "meta", attrs: { name, content } });
}

function propertyTag(tags: HeadTag[], prop: string, content: string | undefined) {
  if (content) tags.push({ tag: "meta", attrs: { property: prop, content } });
}

function robotsFor(page: HeadPage): string {
  if (page.noindex) return NOINDEX_ROBOTS;
  return pick(page.robots, DEFAULT_ROBOTS);
}

function canonicalFor(page: HeadPage, pageUrl: string, fromPage: Absolute): string | undefined {
  if (page.canonical === false) return undefined;
  return page.canonical ? fromPage(page.canonical) : pageUrl;
}

function cardFor(page: HeadPage, xImage: ReturnType<typeof resolveImage>): string {
  return pick(page.card, xImage ? "summary_large_image" : "summary");
}

function imageTypeOf(image: NonNullable<ReturnType<typeof resolveImage>>): string | undefined {
  return pick(image.type, imageType(image.src));
}

function structured(page: HeadPage): readonly object[] {
  if (page.structuredData === undefined) return [];
  if (Array.isArray(page.structuredData)) return page.structuredData as readonly object[];
  return [page.structuredData];
}

export function headTags(page: HeadPage, site: HeadSite, ctx: HeadContext): HeadResult {
  const tags: HeadTag[] = [];
  const meta = (attrs: Record<string, string>) => tags.push({ tag: "meta", attrs });
  const link = (attrs: Record<string, string>) => tags.push({ tag: "link", attrs });
  const named = (name: string, content: string | undefined) => namedTag(tags, name, content);
  const property = (prop: string, content: string | undefined) => propertyTag(tags, prop, content);
  const fromSite = (path: string) => absoluteUrl(ctx.origin, joinBase(ctx.base, path));
  const fromPage = (path: string) => absoluteUrl(ctx.origin, path);
  const based = (path: string) => joinBase(ctx.base, path);

  const shareTitle = pick(page.shareTitle, page.title);
  const description = pick(page.description, site.description);
  const pageUrl = absoluteUrl(ctx.origin, ctx.pathname);
  const canonical = canonicalFor(page, pageUrl, fromPage);

  named("description", description);
  named("robots", robotsFor(page));
  if (canonical) link({ rel: "canonical", href: canonical });
  iconLinks(ctx, based, link);
  meta({
    name: "theme-color",
    content: ctx.colors.dark,
    "data-theme-color": "",
    "data-dark": ctx.colors.dark,
    "data-light": ctx.colors.light,
  });

  const type = pick(page.type, "website");
  property("og:type", type);
  property("og:site_name", site.name);
  property("og:title", shareTitle);
  property("og:description", description);
  property("og:url", pick(canonical, pageUrl));
  property("og:locale", pick(page.locale, site.locale));

  const image = pageImage(page, site, fromPage, fromSite);
  if (image) {
    property("og:image", image.src);
    property("og:image:width", String(image.width));
    property("og:image:height", String(image.height));
    property("og:image:type", imageTypeOf(image));
    property("og:image:alt", image.alt);
  }

  if (type === "article") articleHead(page, property);

  const xImage = xImageFor(page, site, fromPage, fromSite);
  named("twitter:card", cardFor(page, xImage));
  if (page.twitter !== false) {
    named("twitter:site", twitterHandle(pick(page.twitter?.site, site.twitter?.site)));
    named("twitter:creator", twitterHandle(pick(page.twitter?.creator, site.twitter?.creator)));
  }
  named("twitter:title", shareTitle);
  named("twitter:description", description);
  if (xImage) {
    named("twitter:image", xImage.src);
    named("twitter:image:alt", xImage.alt);
  }

  for (const feed of feedLinks(page, site, fromPage, fromSite)) {
    link({ rel: "alternate", type: feedTypes[feed.kind], title: pick(feed.title, site.name), href: feed.href });
  }

  for (const twin of twinLinks(page, fromPage)) link(twin.attrs);

  const sitemap = sitemapHref(page, site, fromSite);
  if (sitemap) link({ rel: "sitemap", type: "application/xml", href: sitemap });

  return { title: page.title, tags, jsonLd: structured(page).map((item) => serializeJsonLd(item)) };
}
