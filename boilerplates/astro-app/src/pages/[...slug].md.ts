import type { APIRoute } from "astro";
import { pageMarkdown, twinEntries, type TwinEntry } from "@hmziqrs/brand-core/twins";
import site from "../site";
import { siteIndex } from "../lib/site-index";

export const prerender = true;

export async function getStaticPaths() {
  const entries = await siteIndex();
  return twinEntries(entries).map((twin) => ({
    params: { slug: twin.md.replace(/^\/+/, "").replace(/\.md$/, "") },
    props: { twin },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const twin = props.twin as TwinEntry;
  return new Response(pageMarkdown({ site, entry: { ...twin.entry, path: twin.path }, locale: twin.locale }), {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
};
