import type { APIRoute } from "astro";
import { localizedEntryPath } from "@hmziqrs/brand-core/site-index";
import { ogPng } from "../../lib/og";
import { baseLocale, siteIndex } from "../../lib/site-index";

export const prerender = true;

export async function getStaticPaths() {
  const entries = await siteIndex();
  const paths: { params: { slug: string }; props: { path: string } }[] = [];
  for (const entry of entries) {
    if (entry.path === "/") continue;
    for (const locale of entry.locales) {
      const path = localizedEntryPath(entry, locale, baseLocale);
      const slug = path.replace(/^\/+/, "").replace(/\/+$/, "");
      if (slug) paths.push({ params: { slug }, props: { path } });
    }
  }
  return paths;
}

export const GET: APIRoute = async (context) => {
  const slug = context.props.path ?? "/" + (context.params.slug ?? "");
  const target = slug.endsWith("/") ? slug : slug + "/";
  const entries = await siteIndex();
  const entry =
    entries.find((candidate) => candidate.path === target) ??
    entries.find((candidate) =>
      candidate.locales.some((locale) => localizedEntryPath(candidate, locale, baseLocale) === target),
    );
  return new Response(new Uint8Array(ogPng(entry ?? null)), { headers: { "content-type": "image/png" } });
};
