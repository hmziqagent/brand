import type { APIRoute } from "astro";
import { atomFor } from "../../lib/feeds";

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(await atomFor("ar"), { headers: { "content-type": "application/atom+xml; charset=utf-8" } });
