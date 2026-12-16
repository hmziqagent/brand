import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";
import {
  feedList,
  headTags,
  imageType,
  themeColors,
  twitterHandle,
  type HeadContext,
  type HeadSite,
  type HeadTag,
} from "../src/head";
import { blogPosting } from "../src/structured-data";

const must = <T>(value: T | null | undefined): T => {
  if (value == null) throw new Error("Missing test value");
  return value;
};

const themeCss = ["../palette.css", "../system.css"]
  .map((file) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8"))
  .join("\n");

const site: HeadSite = {
  name: "Blog",
  description: "Writing by hmziq",
  locale: "en_US",
  twitter: { site: "x.com/hmziqrs?ref=blog.hmziq.rs" },
  og: {
    image: { src: "/og.png", width: 1200, height: 630, alt: "Blog" },
    xImage: { src: "/og-x.png", width: 1200, height: 600, alt: "Blog on X" },
  },
  feeds: feedList({ rss: "/rss.xml", atom: "/atom.xml" }),
};
const ctx: HeadContext = {
  origin: "https://blog.hmziq.rs",
  base: "/notes/",
  pathname: "/notes/hello/",
  colors: { dark: "#0A0A0A", light: "#FFFFFF" },
  icons: { light: true },
};

const key = (t: HeadTag) => {
  const a = t.attrs;
  if (t.tag === "link") return `link:${a.rel}${a.type && a.rel === "alternate" ? `:${a.type}` : ""}`;
  return `meta:${a.property ?? a.name}`;
};
const value = (tags: HeadTag[], name: string) =>
  tags.find((t) => t.attrs.property === name || t.attrs.name === name)?.attrs.content;
const values = (tags: HeadTag[], name: string) =>
  tags.filter((t) => t.attrs.property === name || t.attrs.name === name).map((t) => t.attrs.content);

describe("twitterHandle", () => {
  it("normalizes every way a handle is written", () => {
    expect(twitterHandle("x.com/hmziqrs?ref=blog.hmziq.rs")).toBe("@hmziqrs");
    expect(twitterHandle("https://twitter.com/hmziqrs")).toBe("@hmziqrs");
    expect(twitterHandle("https://x.com/hmziqrs/")).toBe("@hmziqrs");
    expect(twitterHandle("hmziqrs")).toBe("@hmziqrs");
    expect(twitterHandle("@hmziqrs")).toBe("@hmziqrs");
    expect(twitterHandle("x.com")).toBeUndefined();
    expect(twitterHandle("")).toBeUndefined();
    expect(twitterHandle(undefined)).toBeUndefined();
  });
});

describe("imageType / themeColors", () => {
  it("guesses image types from extensions", () => {
    expect(imageType("/og.png")).toBe("image/png");
    expect(imageType("https://a.test/a.JPG?v=1")).toBe("image/jpeg");
    expect(imageType("/a.webp#x")).toBe("image/webp");
    expect(imageType("/a")).toBeUndefined();
  });
  it("reads the page backgrounds from theme.css", () => {
    expect(themeColors(themeCss)).toEqual({ dark: "#0A0A0A", light: "#FFFFFF" });
  });
});

describe("headTags", () => {
  it("emits website tags in order with one origin", () => {
    const out = headTags({ title: "Hello" }, site, ctx);
    expect(out.title).toBe("Hello");
    expect(out.tags.map(key)).toEqual([
      "meta:description",
      "meta:robots",
      "link:canonical",
      "link:icon",
      "link:icon",
      "link:apple-touch-icon",
      "link:manifest",
      "meta:theme-color",
      "meta:og:type",
      "meta:og:site_name",
      "meta:og:title",
      "meta:og:description",
      "meta:og:url",
      "meta:og:locale",
      "meta:og:image",
      "meta:og:image:width",
      "meta:og:image:height",
      "meta:og:image:type",
      "meta:og:image:alt",
      "meta:twitter:card",
      "meta:twitter:site",
      "meta:twitter:title",
      "meta:twitter:description",
      "meta:twitter:image",
      "meta:twitter:image:alt",
      "link:alternate:application/rss+xml",
      "link:alternate:application/atom+xml",
    ]);
    const t = out.tags;
    expect(value(t, "robots")).toBe("index, follow, max-image-preview:large");
    expect(must(t[2]).attrs.href).toBe("https://blog.hmziq.rs/notes/hello/");
    expect(must(t[3]).attrs).toEqual({
      rel: "icon",
      href: "/notes/favicon.svg",
      type: "image/svg+xml",
      "data-theme-favicon": "",
      "data-dark": "/notes/favicon.svg",
      "data-light": "/notes/favicon-light.svg",
    });
    expect(must(t[4]).attrs).toEqual({ rel: "icon", href: "/notes/favicon.ico", sizes: "32x32" });
    expect(must(t[6]).attrs.href).toBe("/notes/site.webmanifest");
    expect(must(t[7]).attrs).toEqual({
      name: "theme-color",
      content: "#0A0A0A",
      "data-theme-color": "",
      "data-dark": "#0A0A0A",
      "data-light": "#FFFFFF",
    });
    expect(value(t, "og:url")).toBe("https://blog.hmziq.rs/notes/hello/");
    expect(value(t, "og:image")).toBe("https://blog.hmziq.rs/notes/og.png");
    expect(value(t, "og:image:type")).toBe("image/png");
    expect(value(t, "og:description")).toBe("Writing by hmziq");
    expect(value(t, "twitter:card")).toBe("summary_large_image");
    expect(value(t, "twitter:site")).toBe("@hmziqrs");
    expect(value(t, "twitter:image")).toBe("https://blog.hmziq.rs/notes/og-x.png");
    expect(must(t.at(-1)).attrs).toEqual({
      rel: "alternate",
      type: "application/atom+xml",
      title: "Blog",
      href: "https://blog.hmziq.rs/notes/atom.xml",
    });
    expect(out.jsonLd).toEqual([]);
  });

  it("emits article tags with ISO dates", () => {
    const out = headTags(
      {
        title: "Post",
        shareTitle: "Post, shared",
        description: "About it",
        type: "article",
        published: new Date("2026-02-03T04:05:06Z"),
        modified: "2026-02-04",
        authors: ["https://hmziq.rs"],
        section: "Rust",
        tags: ["rust", "gpui"],
        image: { src: "/notes/hello/cover.jpg", width: 1600, height: 900, alt: "Cover" },
        twitter: { creator: "https://x.com/someone" },
        structuredData: blogPosting({
          headline: "Post",
          url: "https://blog.hmziq.rs/notes/hello/",
          datePublished: "2026-02-03",
        }),
      },
      site,
      ctx,
    );
    const t = out.tags;
    expect(value(t, "og:type")).toBe("article");
    expect(value(t, "og:title")).toBe("Post, shared");
    expect(value(t, "twitter:title")).toBe("Post, shared");
    expect(value(t, "article:published_time")).toBe("2026-02-03T04:05:06.000Z");
    expect(value(t, "article:modified_time")).toBe("2026-02-04T00:00:00.000Z");
    expect(values(t, "article:author")).toEqual(["https://hmziq.rs"]);
    expect(value(t, "article:section")).toBe("Rust");
    expect(values(t, "article:tag")).toEqual(["rust", "gpui"]);
    expect(value(t, "og:image")).toBe("https://blog.hmziq.rs/notes/hello/cover.jpg");
    expect(value(t, "og:image:type")).toBe("image/jpeg");
    expect(value(t, "twitter:image")).toBe("https://blog.hmziq.rs/notes/hello/cover.jpg");
    expect(value(t, "twitter:creator")).toBe("@someone");
    expect(value(t, "twitter:site")).toBe("@hmziqrs");
    const keys = t.map(key);
    expect(keys.indexOf("meta:og:image:alt")).toBeLessThan(keys.indexOf("meta:article:published_time"));
    expect(keys.indexOf("meta:article:tag")).toBeLessThan(keys.indexOf("meta:twitter:card"));
    expect(out.jsonLd).toHaveLength(1);
    expect(JSON.parse(must(out.jsonLd[0]))["@type"]).toBe("BlogPosting");
  });

  it("handles noindex, no canonical, no images, no feeds, no icons", () => {
    const out = headTags(
      { title: "Draft", noindex: true, robots: "index", canonical: false, image: false, feeds: false, twitter: false },
      site,
      { ...ctx, icons: false },
    );
    const t = out.tags;
    expect(value(t, "robots")).toBe("noindex, nofollow");
    expect(t.some((x) => x.attrs.rel === "canonical")).toBe(false);
    expect(t.some((x) => x.attrs.rel === "icon" || x.attrs.rel === "manifest")).toBe(false);
    expect(value(t, "og:url")).toBe("https://blog.hmziq.rs/notes/hello/");
    expect(value(t, "og:image")).toBeUndefined();
    expect(value(t, "twitter:image")).toBeUndefined();
    expect(value(t, "twitter:card")).toBe("summary");
    expect(value(t, "twitter:site")).toBeUndefined();
    expect(t.some((x) => x.attrs.rel === "alternate")).toBe(false);
  });

  it("keeps a custom canonical and robots, skips the light favicon swap when the pack has none", () => {
    const out = headTags(
      { title: "A", canonical: "https://other.test/a", robots: "index, nofollow", xImage: false },
      site,
      { ...ctx, base: "/", icons: { light: false } },
    );
    const t = out.tags;
    expect(must(t.find((x) => x.attrs.rel === "canonical")).attrs.href).toBe("https://other.test/a");
    expect(value(t, "robots")).toBe("index, nofollow");
    expect(must(t.find((x) => x.attrs.rel === "icon")).attrs).toEqual({
      rel: "icon",
      href: "/favicon.svg",
      type: "image/svg+xml",
    });
    expect(value(t, "og:image")).toBe("https://blog.hmziq.rs/og.png");
    expect(value(t, "twitter:image")).toBeUndefined();
    expect(value(t, "twitter:card")).toBe("summary");
  });
});
describe("head twins and sitemap", () => {
  it("emits markdown and text twins after feeds, then the sitemap link", () => {
    const out = headTags(
      { title: "Hello", twins: { md: "/notes/hello.md", txt: "/notes/hello.txt" } },
      { ...site, sitemap: "/sitemap.xml" },
      ctx,
    );
    const twins = out.tags.filter((t) => t.attrs.type === "text/markdown" || t.attrs.type === "text/plain");
    expect(twins.map((t) => t.attrs)).toEqual([
      { rel: "alternate", type: "text/markdown", href: "https://blog.hmziq.rs/notes/hello.md" },
      { rel: "alternate", type: "text/plain", href: "https://blog.hmziq.rs/notes/hello.txt" },
    ]);
    const keys = out.tags.map(key);
    expect(keys.indexOf("link:alternate:text/markdown")).toBeLessThan(keys.indexOf("link:sitemap"));
    expect(must(out.tags.find((t) => t.attrs.rel === "sitemap")).attrs).toEqual({
      rel: "sitemap",
      type: "application/xml",
      href: "https://blog.hmziq.rs/notes/sitemap.xml",
    });
  });

  it("suppresses twins with false and honours page and site sitemap flags", () => {
    const suppressed = headTags(
      { title: "A", twins: false, sitemap: false },
      { ...site, sitemap: "/sitemap.xml" },
      ctx,
    );
    expect(suppressed.tags.some((t) => t.attrs.type === "text/markdown")).toBe(false);
    expect(suppressed.tags.some((t) => t.attrs.rel === "sitemap")).toBe(false);

    const siteOff = headTags({ title: "A" }, { ...site, sitemap: false }, ctx);
    expect(siteOff.tags.some((t) => t.attrs.rel === "sitemap")).toBe(false);

    const pageOn = headTags({ title: "A", sitemap: true }, { ...site, sitemap: false }, ctx);
    expect(must(pageOn.tags.find((t) => t.attrs.rel === "sitemap")).attrs.href).toBe(
      "https://blog.hmziq.rs/notes/sitemap.xml",
    );

    const plain = headTags({ title: "A" }, site, ctx);
    expect(plain.tags.some((t) => t.attrs.rel === "sitemap")).toBe(false);
  });

  it("lists markdown and text feeds from feedList", () => {
    expect(feedList({ rss: "/rss.xml", markdown: "/blog.md", text: "/blog.txt" }).map((feed) => feed.kind)).toEqual([
      "rss",
      "markdown",
      "text",
    ]);
    const out = headTags(
      {
        title: "A",
        feeds: [
          { kind: "markdown", href: "/blog.md" },
          { kind: "text", href: "/blog.txt" },
        ],
      },
      site,
      ctx,
    );
    expect(out.tags.filter((t) => t.attrs.rel === "alternate").map((t) => t.attrs.type)).toEqual([
      "text/markdown",
      "text/plain",
    ]);
  });
});
