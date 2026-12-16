import { rssXml } from "#lib/site-index.js";
import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = async () =>
  new Response(await rssXml("ar"), {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
