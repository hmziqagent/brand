import { describe, expect, it } from "vitest";
import {
  localeFromPath,
  localizedAlternates,
  localizedPath,
  localizedSitemap,
  localizedUrl,
  stripLocale,
  suggestLocale,
} from "../src/i18n/routing";

const locales = ["en", "ar"];
const site = { url: "https://brand.example/", baseLocale: "en" };

describe("locale prefixes", () => {
  it("reads the locale from the first segment and falls back to the base", () => {
    expect(localeFromPath("/ar/docs", locales)).toBe("ar");
    expect(localeFromPath("/AR", locales)).toBe("ar");
    expect(localeFromPath("/docs/ar", locales)).toBe("en");
    expect(localeFromPath("/en/docs", locales)).toBe("en");
    expect(localeFromPath("/", locales)).toBe("en");
  });

  it("strips only a non-base locale prefix", () => {
    expect(stripLocale("/ar/docs/intro?x=1#top", locales)).toBe("/docs/intro?x=1#top");
    expect(stripLocale("/ar", locales)).toBe("/");
    expect(stripLocale("/ar/", locales)).toBe("/");
    expect(stripLocale("/en/docs", locales)).toBe("/en/docs");
    expect(stripLocale("/arabic", locales)).toBe("/arabic");
  });
});

describe("localizedPath", () => {
  it("leaves the base locale unprefixed and prefixes the others", () => {
    expect(localizedPath("/docs", "en", { locales })).toBe("/docs");
    expect(localizedPath("/docs", "ar", { locales })).toBe("/ar/docs");
    expect(localizedPath("/", "en", { locales })).toBe("/");
    expect(localizedPath("/", "ar", { locales })).toBe("/ar");
  });

  it("switches an existing prefix and keeps the query and fragment", () => {
    expect(localizedPath("/ar/docs?q=1#a", "en", { locales })).toBe("/docs?q=1#a");
    expect(localizedPath("/docs/?q=1", "ar", { locales })).toBe("/ar/docs/?q=1");
  });

  it("honours the base path", () => {
    expect(localizedPath("/docs", "en", { locales, basePath: "/site/" })).toBe("/site/docs");
    expect(localizedPath("/", "en", { locales, basePath: "/site" })).toBe("/site/");
    expect(localizedPath("/", "ar", { locales, basePath: "/site" })).toBe("/site/ar");
    expect(localizedPath("/", "en", { locales, basePath: "/" })).toBe("/");
  });
});

describe("alternates", () => {
  it("lists every locale with x-default on the base and a self canonical", () => {
    const alternates = localizedAlternates("/pricing", locales, { ...site, locale: "ar" });
    expect(alternates).toEqual({
      canonical: "https://brand.example/ar/pricing",
      xDefault: "https://brand.example/pricing",
      alternates: [
        { locale: "en", hreflang: "en", href: "https://brand.example/pricing" },
        { locale: "ar", hreflang: "ar", href: "https://brand.example/ar/pricing" },
      ],
    });
  });

  it("defaults the canonical to the base locale", () => {
    expect(localizedAlternates("/", locales, site).canonical).toBe("https://brand.example/");
  });

  it("builds absolute urls without a double slash", () => {
    expect(localizedUrl("/a", "ar", site.url, { locales, basePath: "/x" })).toBe("https://brand.example/x/ar/a");
  });
});

describe("suggestLocale", () => {
  it("suggests the best supported language that differs from the current one", () => {
    expect(suggestLocale(["ar-SA", "en-GB"], "en", locales)).toBe("ar");
    expect(suggestLocale(["en-GB", "ar"], "en", locales)).toBeUndefined();
    expect(suggestLocale(["fr"], "en", locales)).toBeUndefined();
    expect(suggestLocale([], "en", locales)).toBeUndefined();
  });
});

describe("localizedSitemap", () => {
  it("emits one url per locale with alternates and escapes the xml", () => {
    const xml = localizedSitemap(
      [
        { path: "/faq?a=1&b=2", lastmod: "2026-01-02" },
        { path: "/ar-only", locales: ["ar"] },
      ],
      locales,
      site,
    );
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml.match(/<loc>/g)).toHaveLength(3);
    expect(xml).toContain("<loc>https://brand.example/faq?a=1&amp;b=2</loc>");
    expect(xml).toContain("<loc>https://brand.example/ar/faq?a=1&amp;b=2</loc>");
    expect(xml).toContain("<lastmod>2026-01-02</lastmod>");
    expect(xml).toContain('hreflang="x-default" href="https://brand.example/faq?a=1&amp;b=2"');
    expect(xml).toContain("<loc>https://brand.example/ar/ar-only</loc>");
    expect(xml).not.toContain("<loc>https://brand.example/ar-only</loc>");
  });
});
