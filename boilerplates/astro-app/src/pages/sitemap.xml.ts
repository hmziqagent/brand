import type { APIRoute } from "astro";
import { isDocsKind, isPostKind, type SiteEntry } from "@hmziqrs/brand-core/site-index";
import { localizedSitemap } from "@hmziqrs/brand-core/i18n/routing";
import site from "../site";
import { baseLocale, locales, siteIndex } from "../lib/site-index";

export const prerender = true;

function lastmodOf(entry: SiteEntry): string | undefined {
  const value = entry.updated ?? entry.date;
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

export const GET: APIRoute = async () => {
  const entries = await siteIndex();
  const xml = localizedSitemap(
    entries.map((entry) => ({
      path: entry.path,
      locales: entry.locales,
      lastmod: lastmodOf(entry),
      mdTwin: entry.path === "/" || isPostKind(entry.kind) || isDocsKind(entry.kind),
    })),
    locales,
    { url: site.url, baseLocale, basePath: site.basePath },
  );
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
