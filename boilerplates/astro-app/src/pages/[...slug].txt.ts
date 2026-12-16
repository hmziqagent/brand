import type { APIRoute } from "astro";
import { pageText, twinEntries, type TwinEntry } from "@hmziqrs/brand-core/twins";
import site from "../site";
import { siteIndex } from "../lib/site-index";

export const prerender = true;

export async function getStaticPaths() {
  const entries = await siteIndex();
  return twinEntries(entries).map((twin) => ({
    params: { slug: twin.txt.replace(/^\/+/, "").replace(/\.txt$/, "") },
    props: { twin },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const twin = props.twin as TwinEntry;
  return new Response(pageText({ site, entry: { ...twin.entry, path: twin.path }, locale: twin.locale }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
