import { ogPngForPath } from "#lib/site-index.js";
import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = async () =>
  new Response(new Uint8Array(await ogPngForPath("/")), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
