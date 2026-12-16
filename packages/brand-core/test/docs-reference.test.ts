import { describe, expect, it } from "vitest";
import {
  docsForLocale,
  docsHeadings,
  docsHref,
  docsLinker,
  docsNeighbours,
  docsNeighboursV2,
  docsSiteFromEntries,
  docsTocFromMarkdown,
  docsTrail,
  type DocsEntryInput,
  type DocsSiteConfig,
  type DocsSiteData,
} from "../src/docs-reference";

const page = (key: string, title: string) => ({
  key,
  slug: key,
  translationKey: key,
  locale: "en",
  title,
  group: null,
  groupPath: [],
  blocks: [],
});
const site: DocsSiteData = {
  product: "demo",
  base: "https://demo.dev",
  github: "https://github.com/demo/demo",
  docsRoot: "/docs",
  locale: "en",
  locales: ["en"],
  start: "intro",
  menu: [],
  pages: { intro: page("intro", "Intro"), usage: page("usage", "Usage"), more: page("more", "More") },
  order: ["intro", "usage", "more"],
};

const must = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error("expected a value");
  return value;
};

const entry = (
  locale: string,
  slugPath: string,
  title: string,
  data: Omit<DocsEntryInput["data"], "title"> = {},
): DocsEntryInput => ({
  id: `${locale}/${slugPath}`,
  locale,
  slugPath,
  filePath: `${slugPath}.md`,
  data: { title, ...data },
});

const builderConfig = (overrides: Partial<DocsSiteConfig> = {}): DocsSiteConfig => ({
  product: "demo",
  base: "https://demo.dev/",
  github: "https://github.com/demo/demo/",
  contentDir: "content/docs",
  locales: ["en", "ar"],
  ...overrides,
});

describe("docs reference", () => {
  it("prefixes the ids of a page's h2 and h3 headings and skips deeper ones", () => {
    const blocks = [
      { kind: "h2" as const, id: "a", text: "A" },
      { kind: "h3" as const, id: "b", text: "B" },
      { kind: "h4" as const, id: "c", text: "C" },
      { kind: "p" as const, html: "x" },
    ];
    expect(docsHeadings({ ...page("p", "P"), blocks }, "x")).toEqual([
      { id: "x-a", label: "A", level: 2 },
      { id: "x-b", label: "B", level: 3 },
    ]);
  });

  it("finds the pages on either side, and none past the ends", () => {
    expect(docsNeighbours(site, "usage")).toEqual({ prev: site.pages.intro, next: site.pages.more });
    expect(docsNeighbours(site, "intro").prev).toBeUndefined();
    expect(docsNeighbours(site, "more").next).toBeUndefined();
  });

  it("keeps links to pages in the docs, anchors on the page, and sends the rest out", () => {
    const { go, resolve, html } = docsLinker(site, "#/here", "p");
    expect(go("usage", "flags")).toBe("#/here#~usage~p-flags");
    expect(resolve("/docs/usage#flags")).toEqual({ href: "#/here#~usage~p-flags", external: false });
    expect(resolve("#top")).toEqual({ href: "#p-top", external: false });
    expect(resolve("/blog")).toEqual({ href: "https://demo.dev/blog", external: true });
    expect(resolve("https://example.com")).toEqual({ href: "https://example.com", external: true });
    expect(html('<a href="/docs/more">More</a> <a href="https://x.dev?a=1&amp;b=2">x</a>')).toBe(
      '<a href="#/here#~more">More</a> <a href="https://x.dev?a=1&b=2" target="_blank" rel="noreferrer">x</a>',
    );
  });
});

const guideSite = (): DocsSiteData =>
  docsSiteFromEntries(
    [
      entry("en", "index", "Home", { order: 0 }),
      entry("en", "intro", "Intro", { order: 1 }),
      entry("ar", "intro", "مقدمة", { order: 1 }),
      entry("en", "guide/index", "Guide", { order: 2 }),
      entry("ar", "guide/index", "دليل", { order: 2 }),
      entry("en", "guide/install", "Install", { order: 3 }),
      entry("ar", "guide/install", "تثبيت", { order: 3 }),
    ],
    builderConfig(),
  );

describe("docsSiteFromEntries", () => {
  it("splits pages by locale and strips index slugs", () => {
    const built = guideSite();
    expect(built.locale).toBe("en");
    expect(built.locales).toEqual(["en", "ar"]);
    expect(built.docsRoot).toBe("/docs");
    expect(built.base).toBe("https://demo.dev");
    expect(built.pages["en/"]?.slug).toBe("");
    expect(built.pages["en/guide"]?.slug).toBe("guide");
    expect(built.pages["en/guide"]?.translationKey).toBe("guide");
    expect(built.pages["en/guide"]?.locale).toBe("en");
    expect(built.pages["ar/guide"]?.title).toBe("دليل");
    expect(built.menu.map((group) => group.group)).toEqual([null, "Guide"]);
    expect(built.menu[1]?.pages[0]?.children?.map((link) => link.slug)).toEqual(["guide/install"]);
  });

  it("builds a locale view keyed by slug with that locale's menu", () => {
    const arabic = docsForLocale(guideSite(), "ar");
    expect(arabic.locale).toBe("ar");
    expect(Object.keys(arabic.pages).sort()).toEqual(["guide", "guide/install", "intro"]);
    expect(arabic.pages["guide/install"]?.locale).toBe("ar");
    expect(arabic.menu[1]?.pages[0]?.title).toBe("دليل");
    expect(arabic.menu[1]?.pages[0]?.children?.[0]?.href).toBe("/ar/docs/guide/install");
  });
  it("puts subfolder pages under the folder index page, or flat in the group without one", () => {
    const withIndex = docsSiteFromEntries(
      [
        entry("en", "guide/index", "Guide", { order: 1 }),
        entry("en", "guide/install", "Install", { order: 2 }),
        entry("en", "guide/usage", "Usage", { order: 3 }),
      ],
      builderConfig(),
    );
    expect(withIndex.menu).toHaveLength(1);
    expect(withIndex.menu[0]?.group).toBe("Guide");
    expect(withIndex.menu[0]?.pages[0]?.slug).toBe("guide");
    expect(withIndex.menu[0]?.pages[0]?.children?.map((link) => link.title)).toEqual(["Install", "Usage"]);

    const withoutIndex = docsSiteFromEntries(
      [entry("en", "guide/install", "Install", { order: 1 }), entry("en", "guide/usage", "Usage", { order: 2 })],
      builderConfig(),
    );
    expect(withoutIndex.menu[0]?.pages.map((link) => link.slug)).toEqual(["guide/install", "guide/usage"]);
    expect(withoutIndex.menu[0]?.pages[0]?.children).toBeUndefined();

    const standalone = docsSiteFromEntries([entry("en", "guide/index", "Guide")], builderConfig());
    expect(standalone.menu.map((group) => group.group)).toEqual(["Guide"]);
  });

  it("resolves group labels from section, groupLabels, then the titleized first segment", () => {
    const built = docsSiteFromEntries(
      [
        entry("en", "intro", "Intro", { order: 0 }),
        entry("en", "getting-started/install", "Install", { order: 1, section: "Custom Start" }),
        entry("en", "getting-started/usage", "Usage", { order: 2 }),
        entry("en", "advanced/deep", "Deep", { order: 3 }),
        entry("en", "api/reference", "Reference", { order: 4 }),
      ],
      builderConfig({ groupLabels: { advanced: "Deep Dives" } }),
    );
    expect(built.menu.map((group) => group.group)).toEqual([null, "Custom Start", "Deep Dives", "Api"]);
    expect(built.pages["en/getting-started/install"]?.group).toBe("Custom Start");
    expect(built.pages["en/intro"]?.group).toBeNull();
  });

  it("keeps drafts in pages but out of menu and order, and out of alternates for their locale", () => {
    const built = docsSiteFromEntries(
      [
        entry("en", "intro", "Intro", { order: 1 }),
        entry("en", "guide/install", "Install", { order: 2 }),
        entry("ar", "guide/install", "تثبيت", { order: 2 }),
        entry("en", "guide/draft", "Draft", { order: 3, draft: true }),
        entry("ar", "guide/draft", "مسودة", { order: 3 }),
        entry("en", "guide/secret", "Secret", { order: 4, draft: true }),
        entry("en", "guide/usage", "Usage", { order: 5 }),
        entry("ar", "guide/usage", "استخدام", { order: 5 }),
      ],
      builderConfig(),
    );
    expect(built.order).toEqual(["intro", "guide/install", "guide/draft", "guide/usage"]);
    expect(built.order).not.toContain("guide/secret");
    expect(built.pages["en/guide/draft"]?.draft).toBe(true);
    expect(built.pages["en/guide/draft"]?.alternates?.map((alternate) => alternate.locale)).toEqual(["ar"]);
    expect(built.pages["en/guide/secret"]?.alternates).toEqual([]);
    expect(built.menu.find((group) => group.group === "Guide")?.pages.map((link) => link.slug)).toEqual([
      "guide/install",
      "guide/usage",
    ]);
  });

  it("computes edit urls, honours string and false overrides, and uses the configured branch", () => {
    const entries = [
      entry("en", "guide/install", "Install"),
      entry("en", "guide/custom", "Custom", { edit: "https://example.com/custom.md" }),
      entry("en", "guide/hidden", "Hidden", { edit: false }),
    ];
    const built = docsSiteFromEntries(entries, builderConfig());
    expect(built.pages["en/guide/install"]?.edit).toBe(
      "https://github.com/demo/demo/edit/main/content/docs/guide/install.md",
    );
    expect(built.pages["en/guide/custom"]?.edit).toBe("https://example.com/custom.md");
    expect(built.pages["en/guide/hidden"]?.edit).toBeUndefined();
    expect(built.branch).toBeUndefined();

    const branched = docsSiteFromEntries(entries, builderConfig({ branch: "dev" }));
    expect(branched.branch).toBe("dev");
    expect(branched.pages["en/guide/install"]?.edit).toBe(
      "https://github.com/demo/demo/edit/dev/content/docs/guide/install.md",
    );
  });

  it("sorts order by the minimum order across locales, then by slugPath", () => {
    const built = docsSiteFromEntries(
      [
        entry("en", "usage", "Usage", { order: 5 }),
        entry("ar", "guide/tathbit", "تثبيت", { order: 2, translationKey: "guide/install" }),
        entry("en", "guide/install", "Install", { order: 10 }),
        entry("en", "intro", "Intro", { order: 5 }),
        entry("en", "delta", "Delta"),
        entry("en", "alpha", "Alpha"),
      ],
      builderConfig(),
    );
    expect(built.order).toEqual(["guide/install", "intro", "usage", "alpha", "delta"]);
    expect(built.pages["en/guide/install"]?.alternates).toEqual([
      { locale: "en", slug: "guide/install", href: "/docs/guide/install" },
      { locale: "ar", slug: "guide/tathbit", href: "/ar/docs/guide/tathbit" },
    ]);
    expect(built.pages["en/intro"]?.alternates).toEqual([{ locale: "en", slug: "intro", href: "/docs/intro" }]);
  });
});

describe("docsTocFromMarkdown", () => {
  it("skips frontmatter and fenced code, strips inline markdown, and dedups ids like heading anchors", () => {
    const toc = docsTocFromMarkdown(
      [
        "---",
        "title: Hidden",
        "---",
        "# Top heading",
        "## Getting **started** with `code` and [links](/docs/x)",
        "```md",
        "## Not a heading",
        "```",
        "## Getting started with code and links",
        "### Sub *heading* ![Alt text](img.png)",
        "#### Deep heading",
        "~~~",
        "## Also not a heading",
        "~~~",
        "## Getting started with code and links",
      ].join("\n"),
    );
    expect(toc).toEqual([
      { id: "getting-started-with-code-and-links", label: "Getting started with code and links", depth: 2 },
      { id: "getting-started-with-code-and-links-1", label: "Getting started with code and links", depth: 2 },
      { id: "sub-heading-alt-text", label: "Sub heading Alt text", depth: 3 },
      { id: "getting-started-with-code-and-links-2", label: "Getting started with code and links", depth: 2 },
    ]);
  });
});

describe("docsHref and docsTrail", () => {
  it("builds localized hrefs and links trail crumbs to folder index pages in the same locale", () => {
    const built = docsSiteFromEntries(
      [
        entry("en", "guide/index", "Guidebook", { order: 1 }),
        entry("ar", "guide/index", "دليل", { order: 1 }),
        entry("en", "guide/install", "Install", { order: 2 }),
        entry("ar", "guide/install", "تثبيت", { order: 2 }),
        entry("en", "advanced/install", "Advanced Install", { order: 3 }),
        entry("en", "guide/advanced/page", "Deep", { order: 4 }),
      ],
      builderConfig(),
    );
    expect(docsHref(built, "en", "guide/install")).toBe("/docs/guide/install");
    expect(docsHref(built, "ar", "guide/install")).toBe("/ar/docs/guide/install");
    expect(docsHref(built, "en", "")).toBe("/docs");
    expect(docsHref(built, "ar", "")).toBe("/ar/docs");
    expect(docsHref(built, "en", "guide/index")).toBe("/docs/guide");
    expect(docsHref(built, "en", "index")).toBe("/docs");

    const enInstall = must(built.pages["en/guide/install"]);
    const arInstall = must(built.pages["ar/guide/install"]);
    expect(docsTrail(built, enInstall)).toEqual([{ label: "Guidebook", href: "/docs/guide" }]);
    expect(docsTrail(built, arInstall)).toEqual([{ label: "دليل", href: "/ar/docs/guide" }]);
    expect(docsTrail(built, must(built.pages["en/advanced/install"]))).toEqual([{ label: "Advanced" }]);
    expect(docsTrail(built, must(built.pages["en/guide/advanced/page"]))).toEqual([
      { label: "Guidebook", href: "/docs/guide" },
      { label: "Advanced" },
    ]);
    expect(docsTrail(built, must(built.pages["en/guide"]))).toEqual([]);
  });
});

describe("docsNeighbours v2", () => {
  it("resolves neighbours in the page locale and skips drafts there", () => {
    const built = docsSiteFromEntries(
      [
        entry("en", "intro", "Intro", { order: 1 }),
        entry("ar", "intro", "مقدمة", { order: 1 }),
        entry("en", "guide/install", "Install", { order: 2 }),
        entry("ar", "guide/install", "تثبيت", { order: 2 }),
        entry("en", "guide/draft", "Draft", { order: 3, draft: true }),
        entry("ar", "guide/draft", "مسودة", { order: 3 }),
        entry("en", "guide/usage", "Usage", { order: 4 }),
        entry("ar", "guide/usage", "استخدام", { order: 4 }),
        entry("en", "end", "End", { order: 5 }),
      ],
      builderConfig(),
    );
    const enInstall = must(built.pages["en/guide/install"]);
    const arInstall = must(built.pages["ar/guide/install"]);
    expect(docsNeighboursV2(built, enInstall)).toEqual({
      prev: { title: "Intro", href: "/docs/intro" },
      next: { title: "Usage", href: "/docs/guide/usage" },
    });
    expect(docsNeighbours(built, enInstall)).toEqual(docsNeighboursV2(built, enInstall));
    expect(docsNeighboursV2(built, arInstall)).toEqual({
      prev: { title: "مقدمة", href: "/ar/docs/intro" },
      next: { title: "مسودة", href: "/ar/docs/guide/draft" },
    });
    expect(docsNeighboursV2(built, must(built.pages["en/intro"])).prev).toBeUndefined();
    expect(docsNeighboursV2(built, must(built.pages["en/end"])).next).toBeUndefined();
  });
});
