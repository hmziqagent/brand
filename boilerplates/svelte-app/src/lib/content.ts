import { slug } from "@hmziqrs/brand-core/scroll-spy";
import type { LineArtKind } from "@hmziqrs/brand-core/motion/line-art";
import type { Component } from "svelte";
import type { DocsPageData, DocsSiteData } from "@hmziqrs/brand-core/docs-reference";
import { docsBlocks } from "./docs-blocks.js";

export type Post = {
  title: string;
  summary?: string;
  date: string;
  pubDate: string;
  readingTime?: string;
  updated?: string;
  topic?: string;
  art?: LineArtKind;
  author?: string;
};

export type Docs = {
  title: string;
  lede?: string;
  section?: string | null;
  order: number;
};

type Entry<T> = { slug: string; metadata: T; body: string; Content: Component };

const modules = import.meta.glob("/src/content/posts/*.md");
const sources = import.meta.glob("/src/content/posts/*.md", { query: "?raw", import: "default" });
const docModules = import.meta.glob("/src/content/docs/*.md");
const docSources = import.meta.glob("/src/content/docs/*.md", { query: "?raw", import: "default" });

function entries<T>(
  mods: Record<string, () => Promise<unknown>>,
  raws: Record<string, () => Promise<string>>,
): Promise<Entry<T>[]> {
  return Promise.all(
    Object.keys(mods).map(async (path) => {
      const [mod, body] = await Promise.all([mods[path](), raws[path]()]);
      return {
        slug: (path.split("/").pop() ?? path).replace(/\.md$/, ""),
        metadata: (mod as { metadata: T }).metadata,
        body,
        Content: (mod as { default: Component }).default,
      };
    }),
  );
}

export async function posts(): Promise<(Entry<Post> & { href: string })[]> {
  const list = await entries<Post>(modules, sources);
  return list
    .sort((a, b) => new Date(b.metadata.pubDate).getTime() - new Date(a.metadata.pubDate).getTime())
    .map((p) => ({ ...p, href: `/blog/${p.slug}` }));
}

export async function post(slugOf: string): Promise<(Entry<Post> & { href: string }) | undefined> {
  return (await posts()).find((p) => p.slug === slugOf);
}

export async function docs(): Promise<(Entry<Docs> & { href: string })[]> {
  const list = await entries<Docs>(docModules, docSources);
  return list.sort((a, b) => a.metadata.order - b.metadata.order).map((p) => ({ ...p, href: `/docs/${p.slug}` }));
}

export async function doc(slugOf: string): Promise<(Entry<Docs> & { href: string }) | undefined> {
  return (await docs()).find((p) => p.slug === slugOf);
}

export async function docsSite(): Promise<DocsSiteData> {
  const list = await docs();
  const pages: DocsPageData[] = list.map((p) => ({
    key: p.slug,
    title: p.metadata.title,
    group: p.metadata.section ?? null,
    desc: p.metadata.lede,
    blocks: docsBlocks(p.body),
  }));
  const menu: DocsSiteData["menu"] = [];
  for (const page of pages) {
    const entry = { title: page.title, key: page.key };
    const group = menu.find((g) => g.group === page.group);
    if (group) group.pages.push(entry);
    else menu.push({ group: page.group, pages: [entry] });
  }
  return {
    product: "example",
    base: "https://example.com",
    github: "https://github.com",
    start: pages[0].key,
    menu,
    pages: Object.fromEntries(pages.map((p) => [p.key, p])),
    order: pages.map((p) => p.key),
  };
}

const heading = /^#{2,3}\s+(.+?)\s*$/;

const plain = (text: string) =>
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .trim();

export function headingsOf(body: string): { id: string; label: string }[] {
  const items: { id: string; label: string }[] = [];
  const lines = body.split("\n");
  let fenced = false;
  for (const line of lines) {
    if (line.startsWith("```")) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const match = heading.exec(line);
    if (!match) continue;
    const label = plain(match[1]);
    const id = slug(label);
    if (id) items.push({ id, label });
  }
  return items;
}
