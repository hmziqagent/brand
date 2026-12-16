import { getCollection } from "astro:content";
import { parseLocaleSuffix } from "@hmziqrs/brand-core/content";
import { docsSiteFromEntries, type DocsEntryInput, type DocsSiteData } from "@hmziqrs/brand-core/docs-reference";
import site from "../site";
import { baseLocale, locales } from "./site-index";

export function parseDocsId(id: string): { locale: string; slugPath: string; folder?: string } {
  const parsed = parseLocaleSuffix(id, locales);
  const segments = parsed.slug.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  const folderLocale = locales.find((locale) => locale.toLowerCase() === first.toLowerCase());
  const slugPath = folderLocale && segments.length > 1 ? segments.slice(1).join("/") : parsed.slug;
  return {
    locale: parsed.locale ?? folderLocale ?? baseLocale,
    slugPath,
    ...(folderLocale ? { folder: folderLocale } : {}),
  };
}

type DocsCollectionEntry = Awaited<ReturnType<typeof getCollection<"docs">>>[number];

export async function docsRawEntries(): Promise<{ entry: DocsCollectionEntry; locale: string; slugPath: string }[]> {
  const list = await getCollection("docs");
  return list.map((entry) => {
    const parsed = parseDocsId(entry.id);
    return { entry, locale: parsed.locale, slugPath: parsed.slugPath };
  });
}

let cached: Promise<DocsSiteData> | undefined;

export function docsSite(): Promise<DocsSiteData> {
  cached ??= buildDocsSite();
  return cached;
}

async function buildDocsSite(): Promise<DocsSiteData> {
  const raw = await docsRawEntries();
  const inputs: DocsEntryInput[] = raw.map(({ entry, locale, slugPath }) => {
    const data = entry.data;
    const input: DocsEntryInput["data"] = {
      title: data.title,
      lede: data.lede,
      section: data.group ?? undefined,
      order: data.order,
      draft: data.draft,
    };
    if (data.updated) input.updated = data.updated;
    if (data.reviewed) input.reviewed = data.reviewed;
    if (data.edit === false) input.edit = false;
    else if (typeof data.edit === "string") input.edit = data.edit;
    if (data.applies) input.applies = data.applies;
    if (data.badge) input.badge = data.badge;
    if (data.translationKey) input.translationKey = data.translationKey;
    return {
      id: entry.id,
      locale,
      slugPath,
      filePath: entry.id + ".md",
      data: input,
    };
  });
  return docsSiteFromEntries(inputs, {
    product: site.name,
    base: site.url,
    github: site.github ?? "https://github.com/example",
    contentDir: "src/content/docs",
    locales: [...locales],
  });
}
