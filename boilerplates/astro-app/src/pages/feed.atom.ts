import type { APIRoute } from "astro";
import { atomFor } from "../lib/feeds";
import { baseLocale } from "../lib/site-index";

export const prerender = true;

export const GET: APIRoute = async (context) => {
  const locale = (context.locals as { locale?: string }).locale ?? baseLocale;
  return new Response(await atomFor(locale), { headers: { "content-type": "application/atom+xml; charset=utf-8" } });
};
