import { localizedPath } from "./i18n/routing.ts";
import {
  absoluteEntryUrl,
  bodyFor,
  indexEntries,
  stripFrontmatter,
  twinPath,
  type SiteEntry,
  type SiteIndexInput,
} from "./site-index.ts";

export interface TwinSiteLike {
  name: string;
  url?: string;
  origin?: string;
  basePath?: string;
  description?: string;
  tagline?: string;
}

export interface TwinLink {
  title: string;
  href?: string;
  url?: string;
  path?: string;
}

export interface PageMarkdownInput {
  site: TwinSiteLike;
  entry: SiteEntry;
  locale?: string;
  more?: readonly (SiteEntry | TwinLink)[];
  indexLinks?: readonly (SiteEntry | TwinLink)[];
  index?: readonly (SiteEntry | TwinLink)[];
  links?: readonly (SiteEntry | TwinLink)[];
}

export interface TwinEntry {
  entry: SiteEntry;
  slug: string;
  locale: string;
  path: string;
  md: string;
  txt: string;
  markdown: string;
  text: string;
}

function siteUrlOf(site: TwinSiteLike): string | undefined {
  return site.url ?? site.origin;
}

function canonicalFor(site: TwinSiteLike, entry: SiteEntry): string {
  const url = siteUrlOf(site);
  return url ? absoluteEntryUrl({ url, basePath: site.basePath }, entry.path) : entry.path;
}

function moreLinks(input: PageMarkdownInput): { title: string; href: string }[] {
  const supplied = (input.more ?? input.indexLinks ?? input.index ?? input.links ?? []).slice(0, 3);
  const out: { title: string; href: string }[] = [];
  for (const item of supplied) {
    const linkLike = item as TwinLink;
    const raw = linkLike.href ?? linkLike.url ?? item.path;
    if (!raw) continue;
    const siteUrl = siteUrlOf(input.site);
    const href =
      /^[a-z][a-z\d+.-]*:/i.test(raw) || raw.startsWith("//") || !siteUrl
        ? raw
        : absoluteEntryUrl({ url: siteUrl, basePath: input.site.basePath }, raw.startsWith("/") ? raw : `/${raw}`);
    out.push({ title: item.title, href });
  }
  return out;
}

export function pageMarkdown(input: PageMarkdownInput): string {
  const { site, entry, locale } = input;
  const canonical = canonicalFor(site, entry);
  const title = (locale ? entry.titles?.[locale] : undefined) ?? entry.title;
  const parts: string[] = [`<!-- generated-from: ${canonical} -->`];
  if (title) parts.push(`# ${title}`);
  if (entry.description) parts.push(entry.description);
  const body = bodyFor(entry, locale);
  if (body) parts.push(body);
  const links = moreLinks(input);
  const footer =
    links.length > 0
      ? `More from ${site.name}\n\n${links.map((link) => `- [${link.title}](${link.href})`).join("\n")}`
      : `More from ${site.name}`;
  parts.push(`---\n\n${footer}`);
  return `${parts.join("\n\n")}\n`;
}

export function pageText(input: PageMarkdownInput): string {
  return markdownToPlain(pageMarkdown(input));
}

export const pagePlainText = pageText;

export function markdownToPlain(markdown: string): string {
  let text = stripFrontmatter(markdown).replace(/^\uFEFF/, "");
  text = text.replace(/^(?:[ \t]*(?:\r?\n)?<!--[\s\S]*?-->[ \t]*(?:\r?\n)?)+/, "");

  const protectedBlocks: string[] = [];
  const protect = (code: string): string => {
    const token = `\uE000${protectedBlocks.length}\uE001`;
    protectedBlocks.push(code);
    return token;
  };

  text = text.replace(/^[ \t]*(?:```|~~~)[^\n]*\n([\s\S]*?)^[ \t]*(?:```|~~~)[ \t]*$/gm, (_whole, code: string) =>
    protect(code.replace(/\r?\n$/, "")),
  );
  text = text.replace(/``([^`]+?)``|`([^`\n]+?)`/g, (_whole, doubleCode?: string, singleCode?: string) =>
    protect(doubleCode ?? singleCode ?? ""),
  );

  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g, (_whole, alt: string, url: string) =>
    alt.trim() !== "" ? alt : url,
  );
  text = text.replace(
    /\[([^\]]+)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g,
    (_whole, label: string, url: string) => `${label} (${url})`,
  );
  text = text.replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1");

  const flattenedLines: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith("|")) {
      const cells = trimmed
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim());
      if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue;
      flattenedLines.push(cells.filter((cell) => cell !== "").join(" "));
    } else {
      flattenedLines.push(line);
    }
  }
  text = flattenedLines.join("\n");

  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, "");
  text = text.replace(/^\s{0,3}>\s?/gm, "");
  text = text.replace(/^\s*[-*+]\s+/gm, "");
  text = text.replace(/^\s*(?:[-*_][ \t]*){3,}\s*$/gm, "");
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/__([^_]+)__/g, "$1");
  text = text.replace(/~~([^~]+)~~/g, "$1");
  text = text.replace(/\*([^*\n]+)\*/g, "$1");
  text = text.replace(/(?<![\w])_([^_\n]+)_(?![\w])/g, "$1");

  text = text.replace(/\uE000(\d+)\uE001/g, (_whole, index: string) => protectedBlocks[Number(index)] ?? "");

  text = text
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text === "" ? "" : `${text}\n`;
}

export function twinEntries(index: SiteIndexInput | readonly SiteEntry[]): TwinEntry[] {
  const entries = indexEntries(index);
  const baseLocale = Array.isArray(index) ? undefined : (index as SiteIndexInput).baseLocale;
  return entries.flatMap((entry) =>
    entry.locales.map((locale) => {
      const path = localizedPath(entry.path, locale, {
        locales: entry.locales,
        ...(baseLocale ? { baseLocale } : {}),
      });
      const md = twinPath(path, ".md");
      const txt = twinPath(path, ".txt");
      return { entry, slug: entry.slug, locale, path, md, txt, markdown: md, text: txt };
    }),
  );
}
