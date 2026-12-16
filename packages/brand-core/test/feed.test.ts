import { describe, expect, it } from "vitest";
import { atomFeed, feedItems, localizedFeedPaths, rssFeed, type FeedChannel } from "../src/feed";
import {
  absolutizeHtml,
  cdata,
  coverSrc,
  escapeCdata,
  stripFrontmatter,
  twinPath,
  type SiteEntry,
} from "../src/site-index";

const channel: FeedChannel = {
  title: "Notes",
  link: "https://blog.example/",
  description: "Writing",
  language: "en",
  selfUrl: "https://blog.example/rss.xml",
};

const entry = (overrides: Partial<SiteEntry>): SiteEntry => ({
  slug: "hello",
  kind: "post",
  title: "Hello",
  description: "First post",
  path: "/blog/hello/",
  locales: ["en", "ar"],
  body: "Hello body",
  date: "2026-01-02",
  tags: ["rust", "notes"],
  topic: "Engineering",
  ...overrides,
});

describe("site-index helpers", () => {
  it("builds twin paths for root and nested pages", () => {
    expect(twinPath("/", ".md")).toBe("/index.md");
    expect(twinPath("/blog/x/", ".md")).toBe("/blog/x.md");
    expect(twinPath("/blog/x")).toBe("/blog/x.md");
    expect(twinPath("/blog/x/", "txt")).toBe("/blog/x.txt");
    expect(twinPath("/blog/x.html", ".txt")).toBe("/blog/x.txt");
  });

  it("strips frontmatter idempotently", () => {
    const source = "---\ntitle: Hello\n---\nBody\n";
    const stripped = stripFrontmatter(source);
    expect(stripped).toBe("Body\n");
    expect(stripFrontmatter(stripped)).toBe(stripped);
    expect(stripFrontmatter("Plain\n")).toBe("Plain\n");
    expect(stripFrontmatter("---\nunterminated")).toBe("---\nunterminated");
  });

  it("absolutizes href and src against the page", () => {
    const html = `<p><a href="/about">a</a><img src="cover.png"><a href="https://x.test/y">x</a><a href="#frag">f</a><a href="mailto:a@b.test">m</a></p>`;
    const out = absolutizeHtml(html, "https://blog.example", "/blog/hello/");
    expect(out).toContain(`href="https://blog.example/about"`);
    expect(out).toContain(`src="https://blog.example/blog/hello/cover.png"`);
    expect(out).toContain(`href="https://x.test/y"`);
    expect(out).toContain(`href="#frag"`);
    expect(out).toContain(`href="mailto:a@b.test"`);
  });

  it("reads cover sources from strings and objects", () => {
    expect(coverSrc("/cover.jpg")).toBe("/cover.jpg");
    expect(coverSrc({ src: "/cover.jpg" })).toBe("/cover.jpg");
    expect(coverSrc({ src: { src: "/cover.jpg" } })).toBe("/cover.jpg");
    expect(coverSrc(undefined)).toBeUndefined();
  });

  it("splits CDATA terminators", () => {
    expect(escapeCdata("a ]]> b")).toBe("a ]]]]><![CDATA[> b");
    expect(cdata("a ]]> b")).toBe("<![CDATA[a ]]]]><![CDATA[> b]]>");
  });
});

describe("feedItems", () => {
  it("keeps dated posts newest first, drops other kinds, and applies the limit", () => {
    const items = feedItems(
      [
        entry({ slug: "old", title: "Old", path: "/blog/old/", date: "2025-01-01" }),
        entry({ slug: "page", kind: "page", title: "Page", path: "/about/", date: "2026-06-01" }),
        entry({ slug: "docs", kind: "docs", title: "Docs", path: "/docs/", date: "2026-06-01" }),
        entry({ slug: "new", title: "New", path: "/blog/new/", date: "2026-03-01" }),
      ],
      { limit: 1 },
    );
    expect(items.map((item) => item.title)).toEqual(["New"]);
  });

  it("resolves the localized body, dedups tags with the topic, and filters by locale", () => {
    const items = feedItems(
      [
        entry({
          bodies: { ar: "Arabic body" },
          tags: ["rust", "Engineering"],
          topic: "Engineering",
        }),
        entry({ slug: "en-only", title: "English only", path: "/blog/en-only/", locales: ["en"] }),
      ],
      { locale: "ar" },
    );
    expect(items).toHaveLength(1);
    expect(items[0]?.content).toBe("Arabic body");
    expect(items[0]?.categories).toEqual(["rust", "Engineering"]);
  });

  it("absolutizes links and html when a site is supplied", () => {
    const items = feedItems([entry({ html: `<img src="/cover.png">` })], { origin: "https://blog.example" });
    expect(items[0]?.link).toBe("https://blog.example/blog/hello/");
    expect(items[0]?.guid).toBe(items[0]?.link);
    expect(items[0]?.content).toBe(`<img src="https://blog.example/cover.png">`);
  });
});

describe("rssFeed", () => {
  it("uses the link as the guid by default and keeps a custom guid", () => {
    const xml = rssFeed(channel, [
      { title: "One", link: "https://blog.example/blog/one/", description: "First" },
      { title: "Two", link: "https://blog.example/blog/two/", guid: "urn:two" },
    ]);
    expect(xml).toContain(`<guid isPermaLink="true">https://blog.example/blog/one/</guid>`);
    expect(xml).toContain(`<guid isPermaLink="false">urn:two</guid>`);
  });

  it("escapes CDATA content, absolutizes relative html, and dedups categories", () => {
    const xml = rssFeed(channel, [
      {
        title: "One",
        link: "https://blog.example/blog/one/",
        content: `<p><a href="../about">x</a> ]]></p>`,
        categories: ["rust", "Engineering"],
        category: "rust",
      },
    ]);
    expect(xml).toContain("<content:encoded><![CDATA[");
    expect(xml).toContain("]]]]><![CDATA[>");
    expect(xml).toContain(`href="https://blog.example/blog/about"`);
    expect(xml.match(/<category>rust<\/category>/g)).toHaveLength(1);
    expect(xml).toContain("<category>Engineering</category>");
  });

  it("omits enclosures without a positive length and emits real ones", () => {
    const xml = rssFeed(channel, [
      {
        title: "Audio",
        link: "https://blog.example/a/",
        enclosure: { url: "https://cdn.example/a.mp3", type: "audio/mpeg", length: 1234 },
      },
      {
        title: "Silent",
        link: "https://blog.example/b/",
        enclosure: { url: "https://cdn.example/b.mp3", type: "audio/mpeg", length: 0 },
      },
      { title: "Bare", link: "https://blog.example/c/", enclosure: "https://cdn.example/c.mp3" },
    ]);
    expect(xml).toContain(`<enclosure url="https://cdn.example/a.mp3" length="1234" type="audio/mpeg" />`);
    expect(xml.match(/<enclosure/g)).toHaveLength(1);
  });

  it("stamps lastBuildDate from the newest item and formats pubDate", () => {
    const xml = rssFeed(channel, [
      { title: "Old", link: "https://blog.example/old/", date: "2025-01-02T03:04:05Z" },
      { title: "New", link: "https://blog.example/new/", date: "2026-02-03T04:05:06Z" },
    ]);
    expect(xml).toContain("<lastBuildDate>Tue, 03 Feb 2026 04:05:06 GMT</lastBuildDate>");
    expect(xml).toContain("<pubDate>Thu, 02 Jan 2025 03:04:05 GMT</pubDate>");
  });
});

describe("atomFeed", () => {
  it("uses the link as the entry id and emits ISO dates, categories, and author", () => {
    const xml = atomFeed(channel, [
      {
        title: "One",
        link: "https://blog.example/blog/one/",
        description: "First",
        published: "2026-01-02",
        updated: "2026-01-03",
        categories: ["rust", "rust"],
        author: { name: "hmziq" },
      },
    ]);
    expect(xml).toContain("<id>https://blog.example/blog/one/</id>");
    expect(xml).toContain("<published>2026-01-02T00:00:00.000Z</published>");
    expect(xml).toContain("<updated>2026-01-03T00:00:00.000Z</updated>");
    expect(xml.match(/<category term="rust" \/>/g)).toHaveLength(1);
    expect(xml).toContain("<name>hmziq</name>");
  });

  it("omits enclosures without a positive length", () => {
    const xml = atomFeed(channel, [
      { title: "Bare", link: "https://blog.example/c/", enclosure: "https://cdn.example/c.mp3" },
    ]);
    expect(xml).not.toContain(`rel="enclosure"`);
  });
});

describe("localizedFeedPaths", () => {
  it("prefixes non-base locales only when that locale has feeds", () => {
    expect(
      localizedFeedPaths({ rss: "/rss.xml", atom: "/atom.xml" }, "en", { localesWithFeeds: ["en", "ar"] }),
    ).toEqual({
      rss: "/rss.xml",
      atom: "/atom.xml",
    });
    expect(localizedFeedPaths({ rss: "/rss.xml" }, "ar", { localesWithFeeds: ["en", "ar"] })).toEqual({
      rss: "/ar/rss.xml",
    });
    expect(localizedFeedPaths({ rss: "/rss.xml" }, "de", { localesWithFeeds: ["en", "ar"] })).toEqual({});
    expect(localizedFeedPaths([{ kind: "markdown", href: "/blog.md" }], "ar", { localesWithFeeds: ["ar"] })).toEqual({
      markdown: "/ar/blog.md",
    });
  });
});
