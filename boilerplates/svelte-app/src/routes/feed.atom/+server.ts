import { atomXml, BASE_LOCALE } from "#lib/site-index.js";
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
  new Response(await atomXml(localeOf()), {
    headers: { "content-type": "application/atom+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
