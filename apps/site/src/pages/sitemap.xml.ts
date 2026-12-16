import { localizedSitemap } from "@hmziqrs/brand-core/i18n/routing";
import type { APIRoute } from "astro";
import site from "../site.ts";

const paths = ["/", "/changelog/", "/media/", "/privacy/", "/promos/", "/recipe/", "/rules/", "/stack/", "/terms/"];

export const GET: APIRoute = () =>
  new Response(
    localizedSitemap(
      paths.map((path) => ({ path })),
      ["en"],
      { url: site.url, baseLocale: "en", basePath: site.basePath },
    ),
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
