import { matchLocale } from "./locale.ts";
import { BRAND_BASE_LOCALE } from "./packs.ts";

export type LocaleRouting = {
  locales: readonly string[];
  baseLocale?: string;
  basePath?: string;
};

export type LocaleSite = {
  url: string;
  locale?: string;
  baseLocale?: string;
  basePath?: string;
};

export type LocaleAlternate = {
  locale: string;
  hreflang: string;
  href: string;
};

export type LocalizedAlternates = {
  canonical: string;
  xDefault: string;
  alternates: LocaleAlternate[];
};

export type SitemapEntry = {
  path: string;
  lastmod?: string;
  locales?: readonly string[];
};

const SUFFIX = /[?#]/;

function splitSuffix(path: string): [string, string] {
  const at = path.search(SUFFIX);
  return at === -1 ? [path, ""] : [path.slice(0, at), path.slice(at)];
}

function rooted(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

function basePrefix(basePath: string | undefined): string {
  const trimmed = (basePath ?? "").trim().replace(/\/+$/, "");
  if (trimmed === "") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function prefixedLocale(first: string | undefined, locales: readonly string[], baseLocale: string): string | undefined {
  const lower = (first ?? "").toLowerCase();
  if (lower === "" || lower === baseLocale.toLowerCase()) return undefined;
  return locales.find((locale) => locale.toLowerCase() === lower);
}

export function localeFromPath(pathname: string, locales: readonly string[], baseLocale = BRAND_BASE_LOCALE): string {
  return prefixedLocale(rooted(pathname).split("/")[1], locales, baseLocale) ?? baseLocale;
}

export function stripLocale(pathname: string, locales: readonly string[], baseLocale = BRAND_BASE_LOCALE): string {
  const path = rooted(pathname);
  const [route, suffix] = splitSuffix(path);
  const segments = route.split("/");
  if (prefixedLocale(segments[1], locales, baseLocale) === undefined) return path;
  const rest = `/${segments.slice(2).join("/")}`;
  return `${rest}${suffix}`;
}

export function localizedPath(path: string, locale: string, routing: LocaleRouting): string {
  const baseLocale = routing.baseLocale ?? BRAND_BASE_LOCALE;
  const prefixBase = basePrefix(routing.basePath);
  const raw = rooted(path);
  const [rawRoute, rawSuffix] = splitSuffix(raw);
  const withoutBase =
    prefixBase && (rawRoute === prefixBase || rawRoute.startsWith(`${prefixBase}/`))
      ? rawRoute.slice(prefixBase.length) || "/"
      : rawRoute;
  const [route, suffix] = splitSuffix(`${stripLocale(withoutBase, routing.locales, baseLocale)}${rawSuffix}`);
  const prefix = locale === baseLocale ? "" : `/${locale}`;
  const tail = route === "/" ? prefix || "/" : `${prefix}${route}`;
  return `${prefixBase}${tail}${suffix}`;
}

export function localizedUrl(path: string, locale: string, url: string, routing: LocaleRouting): string {
  return `${url.replace(/\/+$/, "")}${localizedPath(path, locale, routing)}`;
}

export function localizedAlternates(path: string, locales: readonly string[], site: LocaleSite): LocalizedAlternates {
  const baseLocale = site.baseLocale ?? BRAND_BASE_LOCALE;
  const routing = { locales, baseLocale, basePath: site.basePath };
  const href = (locale: string) => localizedUrl(path, locale, site.url, routing);
  return {
    canonical: href(site.locale ?? baseLocale),
    xDefault: href(baseLocale),
    alternates: locales.map((locale) => ({ locale, hreflang: locale, href: href(locale) })),
  };
}

export function suggestLocale(
  languages: readonly string[],
  current: string,
  locales: readonly string[],
): string | undefined {
  const match = matchLocale(languages, locales);
  return match === undefined || match === current ? undefined : match;
}

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => XML_ESCAPES[char] ?? char);
}

export function localizedSitemap(
  entries: readonly SitemapEntry[],
  locales: readonly string[],
  site: LocaleSite,
): string {
  const urls = entries.flatMap((entry) => {
    const set = entry.locales ?? locales;
    const group = localizedAlternates(entry.path, set, site);
    const routing = { locales, baseLocale: site.baseLocale ?? BRAND_BASE_LOCALE, basePath: site.basePath };
    return set.map((locale) => {
      const lines = [
        "  <url>",
        `    <loc>${escapeXml(localizedUrl(entry.path, locale, site.url, routing))}</loc>`,
        ...group.alternates.map(
          (alternate) =>
            `    <xhtml:link rel="alternate" hreflang="${alternate.hreflang}" href="${escapeXml(alternate.href)}" />`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(group.xDefault)}" />`,
      ];
      if (entry.lastmod) lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
      lines.push("  </url>");
      return lines.join("\n");
    });
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}
