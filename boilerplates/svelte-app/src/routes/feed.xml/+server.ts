import { BASE_LOCALE, rssXml } from "#lib/site-index.js";
import { getLocale } from "$paraglide/runtime.js";
import type { RequestHandler } from "./$types";

export const prerender = true;

function localeOf(): string {
  try {
    return getLocale();
  } catch {
    return BASE_LOCALE;
  }
}

export const GET: RequestHandler = async () =>
  new Response(await rssXml(localeOf()), {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
