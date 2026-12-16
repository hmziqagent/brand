import {
  absoluteEntryUrl,
  bodyFor,
  dateTime,
  indexEntries,
  isDocsKind,
  isPostKind,
  type SiteEntry,
  type SiteIndexInput,
} from "./site-index.ts";
import { BRAND_BASE_LOCALE } from "./i18n/packs.ts";
import type { TwinSiteLike } from "./twins.ts";

export interface LlmsLink {
  title?: string;
  label?: string;
  url?: string;
  href?: string;
  path?: string;
  description?: string;
  note?: string;
}

export interface LlmsSection {
  title: string;
  links?: readonly LlmsLink[];
  note?: string;
}

export interface LlmsInput {
  name: string;
  tagline?: string;
  description?: string;
  url?: string;
  origin?: string;
  site?: TwinSiteLike;
  sections?: readonly LlmsSection[];
}

export interface LlmsSectionsOptions {
  locale?: string;
  install?: string | LlmsLink;
  links?: readonly LlmsLink[];
  twins?: boolean;
  twinsNote?: string | false;
}

export interface LlmsFullOptions {
  locale?: string;
  limit?: number;
}

export interface LlmsFullInput {
  name?: string;
  url?: string;
  origin?: string;
  site?: TwinSiteLike;
}

const DEFAULT_TWINS_NOTE =
  "Every page above has a Markdown twin at the same address with .md instead of the trailing slash, and a plain-text twin with .txt.";

function siteUrlOf(input: LlmsInput | LlmsFullInput): string | undefined {
  return input.url ?? input.origin ?? input.site?.url ?? input.site?.origin;
}

function resolveLinkUrl(link: LlmsLink, siteUrl: string | undefined): string {
  const raw = link.url ?? link.href ?? link.path ?? "";
  if (!siteUrl || /^[a-z][a-z\d+.-]*:/i.test(raw) || raw.startsWith("//")) return raw;
  return absoluteEntryUrl(siteUrl, raw.startsWith("/") ? raw : `/${raw}`);
}

function linkLine(link: LlmsLink, siteUrl: string | undefined): string {
  const url = resolveLinkUrl(link, siteUrl);
  const title = link.title ?? link.label ?? url;
  const description = link.description ?? link.note;
  return description ? `- [${title}](${url}): ${description}` : `- [${title}](${url})`;
}

export function llmsText(input: LlmsInput): string {
  const siteUrl = siteUrlOf(input);
  const parts: string[] = [`# ${input.name}`];
  const summary = input.tagline ?? input.description;
  if (summary) parts.push(`> ${summary}`);
  if (input.tagline && input.description && input.description !== input.tagline) parts.push(input.description);
  for (const section of input.sections ?? []) {
    const links = section.links ?? [];
    if (links.length === 0 && !section.note) continue;
    const sectionParts: string[] = [`## ${section.title}`];
    if (section.note) sectionParts.push(section.note);
    if (links.length > 0) sectionParts.push(links.map((link) => linkLine(link, siteUrl)).join("\n"));
    parts.push(sectionParts.join("\n\n"));
  }
  return `${parts.join("\n\n")}\n`;
}

function entryLink(entry: SiteEntry): LlmsLink {
  return { title: entry.title, path: entry.path, description: entry.description };
}

function byOrder(a: SiteEntry, b: SiteEntry, locale: string): number {
  const order = (a.order ?? Number.POSITIVE_INFINITY) - (b.order ?? Number.POSITIVE_INFINITY);
  return order !== 0 ? order : a.path.localeCompare(b.path, locale);
}

function normalizeInstall(install: string | LlmsLink): LlmsLink {
  return typeof install === "string" ? { title: "Install", url: install } : install;
}

export function llmsSectionsFromIndex(
  index: SiteIndexInput | readonly SiteEntry[],
  options: LlmsSectionsOptions = {},
): LlmsSection[] {
  const entries = indexEntries(index);
  const locale = options.locale ?? BRAND_BASE_LOCALE;
  const byLocaleOrder = (a: SiteEntry, b: SiteEntry): number => byOrder(a, b, locale);
  const docs = entries.filter((entry) => isDocsKind(entry.kind)).sort(byLocaleOrder);
  const blog = entries
    .filter((entry) => isPostKind(entry.kind))
    .sort((a, b) => dateTime(b.date ?? b.updated) - dateTime(a.date ?? a.updated));
  const pages = entries.filter((entry) => !isDocsKind(entry.kind) && !isPostKind(entry.kind)).sort(byLocaleOrder);

  const docsLinks = docs.map(entryLink);
  if (options.install) docsLinks.unshift(normalizeInstall(options.install));
  const pagesLinks = pages.map(entryLink);
  if (options.links) pagesLinks.push(...options.links);

  const sections: LlmsSection[] = [];
  if (docsLinks.length > 0) sections.push({ title: "Documentation", links: docsLinks });
  if (blog.length > 0) sections.push({ title: "Blog", links: blog.map(entryLink) });
  if (pagesLinks.length > 0) sections.push({ title: "Pages", links: pagesLinks });
  if (options.twinsNote !== false && options.twins !== false) {
    sections.push({
      title: "Markdown twins",
      note: typeof options.twinsNote === "string" ? options.twinsNote : DEFAULT_TWINS_NOTE,
    });
  }
  return sections;
}

export function llmsFullText(
  input: string | LlmsFullInput,
  entries: SiteIndexInput | readonly SiteEntry[],
  options: LlmsFullOptions = {},
): string {
  const list = indexEntries(entries);
  const filtered = options.locale ? list.filter((entry) => entry.locales.includes(options.locale as string)) : list;
  const limited = options.limit !== undefined ? filtered.slice(0, options.limit) : filtered;
  const name = typeof input === "string" ? input : (input.name ?? input.site?.name);
  const blocks = limited.map((entry) => {
    const parts: string[] = [`# ${entry.title}`];
    if (entry.description) parts.push(entry.description);
    const body = bodyFor(entry, options.locale);
    if (body) parts.push(body);
    return parts.join("\n\n");
  });
  const body = blocks.join("\n\n---\n\n");
  if (!name) return body === "" ? "" : `${body}\n`;
  return blocks.length > 0 ? `# ${name}\n\n---\n\n${body}\n` : `# ${name}\n`;
}
