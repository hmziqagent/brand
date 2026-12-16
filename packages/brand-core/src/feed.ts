import { escapeXml, localizedPath } from "./i18n/routing.ts";
import {
  absoluteEntryUrl,
  absolutizeHtml,
  bodyFor,
  cdata,
  dateTime,
  htmlFor,
  isPostKind,
  type SiteAuthor,
  type SiteEntry,
} from "./site-index.ts";

export type FeedDate = Date | string;

export type FeedAuthor = string | { name: string; email?: string; url?: string; href?: string };

export interface FeedEnclosureObject {
  url: string;
  type?: string;
  length?: number;
}

export type FeedEnclosure = FeedEnclosureObject | string;

export interface FeedChannel {
  title: string;
  link: string;
  description?: string;
  language?: string;
  locale?: string;
  copyright?: string;
  author?: FeedAuthor;
  managingEditor?: string;
  webMaster?: string;
  lastBuildDate?: FeedDate;
  updated?: FeedDate;
  selfUrl?: string;
  feedUrl?: string;
  image?: { url: string; title: string; link: string; width?: number; height?: number };
}

export interface FeedItem {
  title: string;
  link: string;
  guid?: string;
  description?: string;
  content?: string;
  html?: string;
  categories?: readonly string[];
  category?: string;
  author?: FeedAuthor;
  date?: FeedDate;
  published?: FeedDate;
  pubDate?: FeedDate;
  updated?: FeedDate;
  enclosure?: FeedEnclosure;
}

export interface FeedItemsOptions {
  locale?: string;
  limit?: number;
  origin?: string;
  url?: string;
  siteUrl?: string;
  site?: string | { url: string; basePath?: string };
}

export interface LocalizedFeedPathsOptions {
  baseLocale?: string;
  localesWithFeeds?: readonly string[];
  locales?: readonly string[];
}

export type FeedPathsInput =
  | { rss?: string; atom?: string; json?: string; markdown?: string; text?: string }
  | readonly { kind: string; href: string }[];

const enclosureTypes: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/x-m4a",
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  pdf: "application/pdf",
  zip: "application/zip",
};

function guessEnclosureType(url: string): string {
  const ext = (url.split(/[?#]/)[0] ?? "").match(/\.([a-z\d]+)$/i)?.[1]?.toLowerCase();
  return ext ? (enclosureTypes[ext] ?? "application/octet-stream") : "application/octet-stream";
}

function originOf(link: string): string | undefined {
  try {
    return new URL(link).origin;
  } catch {
    return undefined;
  }
}

function absoluteAgainst(value: string, baseLink: string | undefined): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith("//")) return value;
  const origin = baseLink ? originOf(baseLink) : undefined;
  if (!origin) return value;
  try {
    const base =
      baseLink && !/^[a-z][a-z\d+.-]*:/i.test(baseLink) ? new URL(baseLink, `${origin}/`).href : `${origin}/`;
    return new URL(value, base).href;
  } catch {
    return value;
  }
}

function itemCategories(item: FeedItem): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const category of [...(item.categories ?? []), ...(item.category ? [item.category] : [])]) {
    const value = category.trim();
    if (value === "" || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

function authorParts(author: FeedAuthor | undefined): { name?: string; email?: string; url?: string } {
  if (!author) return {};
  if (typeof author === "string") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(author) ? { name: author, email: author } : { name: author };
  }
  return { name: author.name || author.email, email: author.email, url: author.url ?? author.href };
}

function itemDate(item: FeedItem): FeedDate | undefined {
  return item.updated ?? item.published ?? item.date ?? item.pubDate;
}

function itemPublished(item: FeedItem): FeedDate | undefined {
  return item.published ?? item.date ?? item.pubDate ?? item.updated;
}

function newestDate(items: readonly FeedItem[]): FeedDate | undefined {
  let best: FeedDate | undefined;
  let bestTime = Number.NEGATIVE_INFINITY;
  for (const item of items) {
    const value = itemDate(item);
    const time = dateTime(value);
    if (time > bestTime) {
      bestTime = time;
      best = value;
    }
  }
  return best;
}

function rfc822(value: FeedDate): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toUTCString();
}

function isoDate(value: FeedDate): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
}

function resolvedEnclosure(
  item: FeedItem,
  channel: FeedChannel,
): { url: string; type: string; length: number } | undefined {
  const enclosure = item.enclosure;
  if (!enclosure) return undefined;
  const object = typeof enclosure === "string" ? { url: enclosure } : enclosure;
  if (typeof object.length !== "number" || !(object.length > 0)) return undefined;
  const url = absoluteAgainst(object.url, channel.link);
  return { url, type: object.type ?? guessEnclosureType(url), length: object.length };
}

function resolvedContent(item: FeedItem, channel: FeedChannel): string | undefined {
  const raw = item.html ?? item.content;
  if (raw === undefined) return undefined;
  const origin = originOf(channel.link);
  return origin ? absolutizeHtml(raw, origin, item.link) : raw;
}

function rssAuthorLines(item: FeedItem): string[] {
  const author = authorParts(item.author);
  if (!author.name && !author.email) return [];
  const lines: string[] = [];
  if (author.email)
    lines.push(
      `        <author>${escapeXml(author.email)}${author.name && author.name !== author.email ? ` (${escapeXml(author.name)})` : ""}</author>`,
    );
  if (author.name) lines.push(`        <dc:creator>${escapeXml(author.name)}</dc:creator>`);
  return lines;
}

function rssChannelLines(channel: FeedChannel, items: readonly FeedItem[]): string[] {
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
  ];
  const selfUrl = channel.selfUrl ?? channel.feedUrl;
  if (selfUrl)
    lines.push(
      `    <atom:link href="${escapeXml(absoluteAgainst(selfUrl, channel.link))}" rel="self" type="application/rss+xml" />`,
    );
  if (channel.description) lines.push(`    <description>${escapeXml(channel.description)}</description>`);
  const language = channel.language ?? channel.locale;
  if (language) lines.push(`    <language>${escapeXml(language)}</language>`);
  if (channel.copyright) lines.push(`    <copyright>${escapeXml(channel.copyright)}</copyright>`);
  if (channel.managingEditor) lines.push(`    <managingEditor>${escapeXml(channel.managingEditor)}</managingEditor>`);
  if (channel.webMaster) lines.push(`    <webMaster>${escapeXml(channel.webMaster)}</webMaster>`);
  const lastBuildDate = channel.lastBuildDate ?? newestDate(items);
  if (lastBuildDate) lines.push(`    <lastBuildDate>${escapeXml(rfc822(lastBuildDate))}</lastBuildDate>`);
  if (channel.image) {
    lines.push(`    <image>`);
    lines.push(`      <url>${escapeXml(absoluteAgainst(channel.image.url, channel.link))}</url>`);
    lines.push(`      <title>${escapeXml(channel.image.title)}</title>`);
    lines.push(`      <link>${escapeXml(absoluteAgainst(channel.image.link, channel.link))}</link>`);
    if (channel.image.width !== undefined) lines.push(`      <width>${channel.image.width}</width>`);
    if (channel.image.height !== undefined) lines.push(`      <height>${channel.image.height}</height>`);
    lines.push(`    </image>`);
  }
  const channelAuthor = authorParts(channel.author);
  if (channelAuthor.email) lines.push(`    <author>${escapeXml(channelAuthor.email)}</author>`);
  return lines;
}

function rssItemLines(channel: FeedChannel, item: FeedItem): string[] {
  const link = absoluteAgainst(item.link, channel.link);
  const guid = item.guid ?? link;
  const isPermaLink = guid === link || /^https?:\/\//i.test(guid) ? "true" : "false";
  const lines: string[] = [`    <item>`];
  lines.push(`      <title>${escapeXml(item.title)}</title>`);
  lines.push(`      <link>${escapeXml(link)}</link>`);
  lines.push(`      <guid isPermaLink="${isPermaLink}">${escapeXml(guid)}</guid>`);
  if (item.description) lines.push(`      <description>${escapeXml(item.description)}</description>`);
  const content = resolvedContent(item, channel);
  if (content !== undefined) lines.push(`      <content:encoded>${cdata(content)}</content:encoded>`);
  for (const category of itemCategories(item)) lines.push(`      <category>${escapeXml(category)}</category>`);
  lines.push(...rssAuthorLines(item));
  const published = itemPublished(item);
  if (published) lines.push(`      <pubDate>${escapeXml(rfc822(published))}</pubDate>`);
  const enclosure = resolvedEnclosure(item, channel);
  if (enclosure)
    lines.push(
      `      <enclosure url="${escapeXml(enclosure.url)}" length="${enclosure.length}" type="${escapeXml(enclosure.type)}" />`,
    );
  lines.push(`    </item>`);
  return lines;
}

export function rssFeed(channel: FeedChannel, items: readonly FeedItem[]): string {
  const lines = [...rssChannelLines(channel, items)];
  for (const item of items) lines.push(...rssItemLines(channel, item));
  lines.push(`  </channel>`, `</rss>`, ``);
  return lines.join("\n");
}

function atomAuthorLines(author: FeedAuthor | undefined, indent: string): string[] {
  const parts = authorParts(author);
  if (!parts.name && !parts.email && !parts.url) return [];
  const lines = [`${indent}<author>`];
  if (parts.name) lines.push(`${indent}  <name>${escapeXml(parts.name)}</name>`);
  if (parts.email) lines.push(`${indent}  <email>${escapeXml(parts.email)}</email>`);
  if (parts.url) lines.push(`${indent}  <uri>${escapeXml(parts.url)}</uri>`);
  lines.push(`${indent}</author>`);
  return lines;
}

function atomEntryLines(channel: FeedChannel, item: FeedItem): string[] {
  const link = absoluteAgainst(item.link, channel.link);
  const published = itemPublished(item);
  const itemUpdated = item.updated ?? published;
  const lines: string[] = [`  <entry>`];
  lines.push(`    <id>${escapeXml(item.guid ?? link)}</id>`);
  lines.push(`    <title>${escapeXml(item.title)}</title>`);
  lines.push(`    <link rel="alternate" href="${escapeXml(link)}" />`);
  if (published) lines.push(`    <published>${escapeXml(isoDate(published))}</published>`);
  if (itemUpdated) lines.push(`    <updated>${escapeXml(isoDate(itemUpdated))}</updated>`);
  if (item.description) lines.push(`    <summary>${escapeXml(item.description)}</summary>`);
  const content = resolvedContent(item, channel);
  if (content !== undefined) lines.push(`    <content type="html">${escapeXml(content)}</content>`);
  for (const category of itemCategories(item)) lines.push(`    <category term="${escapeXml(category)}" />`);
  lines.push(...atomAuthorLines(item.author, "    "));
  const enclosure = resolvedEnclosure(item, channel);
  if (enclosure)
    lines.push(
      `    <link rel="enclosure" href="${escapeXml(enclosure.url)}" type="${escapeXml(enclosure.type)}" length="${enclosure.length}" />`,
    );
  lines.push(`  </entry>`);
  return lines;
}

export function atomFeed(channel: FeedChannel, items: readonly FeedItem[]): string {
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<feed xmlns="http://www.w3.org/2005/Atom">`,
    `  <id>${escapeXml(channel.link)}</id>`,
    `  <title>${escapeXml(channel.title)}</title>`,
    `  <link rel="alternate" href="${escapeXml(channel.link)}" />`,
  ];
  const selfUrl = channel.selfUrl ?? channel.feedUrl;
  if (selfUrl) lines.push(`  <link rel="self" href="${escapeXml(absoluteAgainst(selfUrl, channel.link))}" />`);
  if (channel.description) lines.push(`  <subtitle>${escapeXml(channel.description)}</subtitle>`);
  const updated = channel.updated ?? newestDate(items);
  if (updated) lines.push(`  <updated>${escapeXml(isoDate(updated))}</updated>`);
  const language = channel.language ?? channel.locale;
  if (language) lines.push(`  <language>${escapeXml(language)}</language>`);
  lines.push(...atomAuthorLines(channel.author, "  "));
  for (const item of items) lines.push(...atomEntryLines(channel, item));
  lines.push(`</feed>`, ``);
  return lines.join("\n");
}

function feedAuthorOf(entry: SiteEntry): FeedAuthor | undefined {
  const author: SiteAuthor | undefined = entry.author;
  if (!author) return undefined;
  if (typeof author === "string") return author;
  return { name: author.name, url: author.url ?? author.href };
}

function dedup(values: readonly (string | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const trimmed = value?.trim() ?? "";
    if (trimmed === "" || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

export function feedItems(entries: readonly SiteEntry[], options: FeedItemsOptions = {}): FeedItem[] {
  if (options.limit !== undefined && options.limit <= 0) return [];
  const locale = options.locale;
  const siteRef = options.site ?? options.origin ?? options.url ?? options.siteUrl;
  const linkFor = (entry: SiteEntry): string => {
    if (!siteRef) return entry.path;
    return absoluteEntryUrl(siteRef, entry.path);
  };
  const sorted = entries
    .filter((entry) => isPostKind(entry.kind))
    .filter((entry) => !locale || entry.locales.includes(locale))
    .sort((a, b) => dateTime(b.date ?? b.updated) - dateTime(a.date ?? a.updated));
  const limited = options.limit !== undefined ? sorted.slice(0, options.limit) : sorted;
  return limited.map((entry) => {
    const link = linkFor(entry);
    const html = htmlFor(entry, locale);
    const localizedBody = bodyFor(entry, locale);
    const content = html ?? (localizedBody !== "" ? localizedBody : undefined);
    const origin = siteRef ? originOf(typeof siteRef === "string" ? siteRef : siteRef.url) : undefined;
    const resolvedContentValue = html && origin ? absolutizeHtml(html, origin, entry.path) : content;
    return {
      title: entry.title,
      link,
      guid: link,
      description: entry.description,
      content: resolvedContentValue,
      categories: dedup([...(entry.tags ?? []), entry.topic]),
      author: feedAuthorOf(entry),
      date: entry.date ?? entry.updated,
      published: entry.date ?? entry.updated,
      updated: entry.updated ?? entry.date,
      enclosure: entry.enclosure,
    };
  });
}

export function localizedFeedPaths(
  feeds: FeedPathsInput,
  locale: string,
  options: LocalizedFeedPathsOptions = {},
): Record<string, string> {
  const localesWithFeeds = options.localesWithFeeds ?? options.locales ?? [];
  if (localesWithFeeds.length > 0 && !localesWithFeeds.includes(locale)) return {};
  const routing = {
    locales: localesWithFeeds.length > 0 ? localesWithFeeds : [locale],
    ...(options.baseLocale ? { baseLocale: options.baseLocale } : {}),
  };
  const convert = (href: string): string => localizedPath(href, locale, routing);
  if (Array.isArray(feeds)) {
    const list = feeds as readonly { kind: string; href: string }[];
    const out: Record<string, string> = {};
    for (const feed of list) {
      if (feed.href) out[feed.kind] = convert(feed.href);
    }
    return out;
  }
  const out: Record<string, string> = {};
  const feedRecord = feeds as { rss?: string; atom?: string; json?: string; markdown?: string; text?: string };
  for (const kind of ["rss", "atom", "json", "markdown", "text"] as const) {
    const href = feedRecord[kind];
    if (href) out[kind] = convert(href);
  }
  return out;
}
