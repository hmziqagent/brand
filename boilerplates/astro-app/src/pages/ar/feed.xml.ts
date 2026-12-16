import type { APIRoute } from "astro";
import { rssFor } from "../../lib/feeds";

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(await rssFor("ar"), { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
