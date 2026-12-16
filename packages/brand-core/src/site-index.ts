import { localizedPath } from "./i18n/routing.ts";
import { absoluteUrl, joinBase } from "./paths.ts";

export { escapeXml } from "./i18n/routing.ts";

export type SiteDate = Date | string;

export interface SiteCoverObject {
  src: string | { src: string };
  alt?: string;
  width?: number;
  height?: number;
}

export type SiteCover = string | SiteCoverObject;

export interface SiteAuthorObject {
  name: string;
  url?: string;
  href?: string;
  image?: string;
  sameAs?: readonly string[];
}

export type SiteAuthor = string | SiteAuthorObject;

export interface SiteEnclosureObject {
  url: string;
  type?: string;
  length?: number;
}

export type SiteEnclosure = string | SiteEnclosureObject;

export interface SiteEntry {
  slug: string;
  kind: string;
  title: string;
  titles?: Partial<Record<string, string>>;
  description?: string;
  path: string;
  locales: readonly string[];
  body: string;
  bodies?: Readonly<Record<string, string>>;
  html?: string;
  htmls?: Readonly<Record<string, string>>;
  date?: SiteDate;
  updated?: SiteDate;
  topic?: string;
  tags?: readonly string[];
  section?: string;
  author?: SiteAuthor;
  cover?: SiteCover;
  enclosure?: SiteEnclosure;
  order?: number;
}

export interface SiteIndexInput {
  entries: readonly SiteEntry[];
  locales?: readonly string[];
  baseLocale?: string;
  url?: string;
  origin?: string;
  basePath?: string;
}

export type SiteIndex = SiteIndexInput;

export function indexEntries(index: SiteIndexInput | readonly SiteEntry[]): readonly SiteEntry[] {
  return Array.isArray(index) ? (index as readonly SiteEntry[]) : (index as SiteIndexInput).entries;
}

export function stripFrontmatter(markdown: string): string {
  const text = markdown.startsWith("\uFEFF") ? markdown.slice(1) : markdown;
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return markdown;
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]?.trim();
    if (line === "---" || line === "...") return lines.slice(i + 1).join("\n");
  }
  return markdown;
}

export function twinPath(path: string, ext = ".md"): string {
  const suffix = ext === "" || ext === "." ? ".md" : ext.startsWith(".") ? ext : `.${ext}`;
  const at = path.search(/[?#]/);
  const route = at === -1 ? path : path.slice(0, at);
  const rest = at === -1 ? "" : path.slice(at);
  const rootedRoute = route.startsWith("/") ? route : `/${route}`;
  if (rootedRoute === "/" || rootedRoute === "") return `/index${suffix}${rest}`;
  const clean = rootedRoute.replace(/\/+$/, "");
  const withExt = /\.[a-z\d]+$/i.test(clean) ? clean.replace(/\.[a-z\d]+$/i, suffix) : `${clean}${suffix}`;
  return `${withExt}${rest}`;
}

const SCHEME = /^[a-z][a-z\d+.-]*:/i;

export function escapeCdata(text: string): string {
  return text.replaceAll("]]>", "]]]]><![CDATA[>");
}

export function cdata(text: string): string {
  return `<![CDATA[${escapeCdata(text)}]]>`;
}

function resolveReference(value: string, origin: string, pagePath?: string): string {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.startsWith("#") || trimmed.startsWith("?")) return value;
  if (SCHEME.test(trimmed)) return value;
  const root = origin.replace(/\/+$/, "");
  if (root === "") return value;
  const originRoot = `${root}/`;
  try {
    const base = pagePath ? new URL(pagePath, originRoot).href : originRoot;
    return new URL(trimmed, base).href;
  } catch {
    return value;
  }
}

export function absolutizeHtml(html: string, origin: string, pagePath?: string): string {
  const pattern = /(?<![-\w])(href|src)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s"'`>]+))/gi;
  let out = "";
  let last = 0;
  for (const match of html.matchAll(pattern)) {
    const whole = match[0];
    const attr = match[1] ?? "";
    const eq = match[2] ?? "";
    const dq = match[3];
    const sq = match[4];
    const bare = match[5];
    const value = dq ?? sq ?? bare ?? "";
    const resolved = resolveReference(value, origin, pagePath);
    const quoted =
      dq !== undefined
        ? `${attr}${eq}"${resolved}"`
        : sq !== undefined
          ? `${attr}${eq}'${resolved}'`
          : `${attr}${eq}${resolved}`;
    out += html.slice(last, match.index) + quoted;
    last = match.index + whole.length;
  }
  return out + html.slice(last);
}

export function coverSrc(cover: SiteCover | undefined): string | undefined {
  if (!cover) return undefined;
  const src = typeof cover === "string" ? cover : typeof cover.src === "string" ? cover.src : cover.src.src;
  return src.trim() === "" ? undefined : src;
}

export function bodyFor(entry: SiteEntry, locale?: string): string {
  const localized = locale ? entry.bodies?.[locale] : undefined;
  return stripFrontmatter(localized ?? entry.body ?? "");
}

export function htmlFor(entry: SiteEntry, locale?: string): string | undefined {
  if (locale) {
    const localizedHtml = entry.htmls?.[locale];
    if (localizedHtml !== undefined) return localizedHtml;
    if (entry.bodies?.[locale] !== undefined) return undefined;
  }
  return entry.html;
}

export function entryDate(entry: SiteEntry): SiteDate | undefined {
  return entry.date ?? entry.updated;
}

export function dateTime(value: SiteDate | undefined): number {
  if (value === undefined) return Number.NEGATIVE_INFINITY;
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

const POST_KINDS = new Set(["post", "blog", "blogpost", "blog-post", "article"]);
const DOCS_KINDS = new Set(["docs", "doc", "documentation"]);
const PAGE_KINDS = new Set(["page", "pages"]);

export function isPostKind(kind: string): boolean {
  return POST_KINDS.has(kind.trim().toLowerCase());
}

export function isDocsKind(kind: string): boolean {
  return DOCS_KINDS.has(kind.trim().toLowerCase());
}

export function isPageKind(kind: string): boolean {
  return PAGE_KINDS.has(kind.trim().toLowerCase());
}

function siteBasePath(site: string | { url: string; basePath?: string }): string {
  const explicit = typeof site === "string" ? undefined : site.basePath;
  if (explicit !== undefined) return explicit.replace(/\/+$/, "");
  const url = typeof site === "string" ? site : site.url;
  try {
    const pathname = new URL(url).pathname;
    return pathname === "/" ? "" : pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

function joinedEntryPath(site: string | { url: string; basePath?: string }, path: string): string {
  const trimmedBase = siteBasePath(site);
  const rootedPath = path.startsWith("/") ? path : `/${path}`;
  const alreadyBased = trimmedBase !== "" && (rootedPath === trimmedBase || rootedPath.startsWith(`${trimmedBase}/`));
  return alreadyBased ? rootedPath : joinBase(trimmedBase || "/", rootedPath);
}

export function absoluteEntryUrl(site: string | { url: string; basePath?: string }, path: string): string {
  if (SCHEME.test(path) || path.startsWith("//")) return path;
  const url = typeof site === "string" ? site : site.url;
  const joined = joinedEntryPath(site, path);
  try {
    return absoluteUrl(new URL(url).origin, joined);
  } catch {
    return `${url.replace(/\/+$/, "")}${joined.startsWith("/") ? joined : `/${joined}`}`;
  }
}

export function localizedEntryPath(entry: SiteEntry, locale: string, baseLocale?: string): string {
  return localizedPath(entry.path, locale, {
    locales: entry.locales,
    ...(baseLocale ? { baseLocale } : {}),
  });
}
