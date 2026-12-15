import { describe, expect, it } from "vitest";
import { localizedAlternates, localizedSitemap } from "../src/i18n/routing";

const locales = ["en", "ar", "de"];

function urlBlocks(xml: string) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1] ?? "";
    const loc = /<loc>(.*?)<\/loc>/.exec(block)?.[1] ?? "";
    const links = [...block.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)].map(
      (link) => ({
        hreflang: link[1] ?? "",
        href: link[2] ?? "",
      }),
    );
    return { loc, links };
  });
}

describe("head alternates and sitemap alternates", () => {
  for (const [name, site] of [
    ["root site", { url: "https://acme.test" }],
    ["site with a base path", { url: "https://acme.test/", basePath: "/kit", baseLocale: "en" }],
  ] as const) {
    for (const path of ["/", "/docs", "/docs/install?ref=1"]) {
      it(`agrees for ${path} on the ${name}`, () => {
        const head = localizedAlternates(path, locales, site);
        const blocks = urlBlocks(localizedSitemap([{ path }], locales, site));
        expect(blocks).toHaveLength(locales.length);
        for (const block of blocks) {
          expect(block.links.filter((link) => link.hreflang !== "x-default")).toEqual(
            head.alternates.map((alternate) => ({ hreflang: alternate.hreflang, href: alternate.href })),
          );
          expect(block.links.filter((link) => link.hreflang === "x-default")).toEqual([
            { hreflang: "x-default", href: head.xDefault },
          ]);
          expect(head.alternates.map((alternate) => alternate.href)).toContain(block.loc);
        }
        expect(blocks.map((block) => block.loc)).toEqual(head.alternates.map((alternate) => alternate.href));
      });
    }
  }
});
