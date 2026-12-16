import type { APIRoute } from "astro";
import { llmsSectionsFromIndex, llmsText, type LlmsSection } from "@hmziqrs/brand-core/llms";
import site from "../site";
import { install } from "../lib/example";
import { baseLocale, siteIndex } from "../lib/site-index";

export const prerender = true;

export const GET: APIRoute = async () => {
  const entries = await siteIndex();
  const sections: LlmsSection[] = [...llmsSectionsFromIndex(entries, { locale: baseLocale })];
  const installSection: LlmsSection = { title: "Install", note: install };
  const twinsAt = sections.findIndex((section) => section.title === "Markdown twins");
  if (twinsAt === -1) sections.push(installSection);
  else sections.splice(twinsAt, 0, installSection);
  return new Response(llmsText({ name: site.name, description: site.description, url: site.url, sections }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
