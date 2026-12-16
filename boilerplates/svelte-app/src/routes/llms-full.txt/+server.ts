import { llmsFullTxt } from "#lib/site-index.js";
import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = async () =>
  new Response(await llmsFullTxt(), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
