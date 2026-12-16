import { robotsText } from "@hmziqrs/brand-core/i18n/routing";
import type { APIRoute } from "astro";
import site from "../site.ts";

export const GET: APIRoute = () =>
  new Response(
    robotsText({
      disallow: ["/media/raw/", "/tokens/"],
      sitemapUrl: `${site.url.replace(/\/+$/, "")}/sitemap.xml`,
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
