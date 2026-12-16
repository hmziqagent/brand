import { describe, expect, it } from "vitest";
import {
  blog,
  blogPosting,
  breadcrumbList,
  collectionPage,
  docsJsonLd,
  faqPage,
  homeJsonLd,
  itemList,
  organization,
  person,
  postJsonLd,
  profilePage,
  publisherFor,
  serializeJsonLd,
  softwareApplication,
  softwareSourceCode,
  webSite,
} from "../src/structured-data";

describe("structured data", () => {
  it("adds @context to every top-level node", () => {
    for (const node of [
      webSite({ name: "Blog", url: "https://blog.hmziq.rs/" }),
      person({ name: "hmziq" }),
      organization({ name: "freeoxide", logo: "https://freeoxide.com/icon-512.png" }),
      breadcrumbList([{ name: "Home", url: "https://a.test/" }]),
      blogPosting({ headline: "Post", url: "https://a.test/p", datePublished: "2026-01-02" }),
    ]) {
      expect(node["@context"]).toBe("https://schema.org");
    }
  });

  it("builds a BlogPosting", () => {
    const node = blogPosting({
      headline: "Hello",
      url: "https://blog.hmziq.rs/hello",
      description: "First",
      image: "https://blog.hmziq.rs/hello.png",
      datePublished: new Date("2026-01-02T00:00:00Z"),
      author: { name: "hmziq", url: "https://hmziq.rs", sameAs: ["https://x.com/hmziqrs"] },
      publisher: { name: "Blog", logo: "https://blog.hmziq.rs/icon-512.png" },
      publisherType: "organization",
      keywords: ["rust", "astro"],
    });
    expect(node).toMatchObject({
      "@type": "BlogPosting",
      headline: "Hello",
      mainEntityOfPage: { "@type": "WebPage", "@id": "https://blog.hmziq.rs/hello" },
      datePublished: "2026-01-02T00:00:00.000Z",
      dateModified: "2026-01-02T00:00:00.000Z",
      author: { "@type": "Person", name: "hmziq", sameAs: ["https://x.com/hmziqrs"] },
      publisher: {
        "@type": "Organization",
        logo: { "@type": "ImageObject", url: "https://blog.hmziq.rs/icon-512.png" },
      },
      keywords: "rust, astro",
    });
    expect((node.author as Record<string, unknown>)["@context"]).toBeUndefined();
  });

  it("numbers breadcrumbs from 1", () => {
    const node = breadcrumbList([
      { name: "Home", url: "https://a.test/" },
      { name: "Post", url: "https://a.test/p" },
    ]);
    expect(node.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://a.test/" },
      { "@type": "ListItem", position: 2, name: "Post", item: "https://a.test/p" },
    ]);
  });

  it("serializes safely for a script tag", () => {
    const out = serializeJsonLd({ text: "</script><!-- \u2028 \u2029" });
    expect(out).not.toContain("<");
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
    expect(out).toContain("\\u003c/script>");
    expect(JSON.parse(out)).toEqual({ text: "</script><!-- \u2028 \u2029" });
  });
});

describe("blog, collection pages and isPartOf", () => {
  it("links a BlogPosting to its blog", () => {
    const node = blogPosting({
      headline: "Post",
      url: "https://a.test/blog/p",
      datePublished: "2026-01-02",
      isPartOf: { url: "https://a.test/blog/", name: "Notes" },
    });
    expect(node.isPartOf).toEqual({
      "@type": "Blog",
      "@id": "https://a.test/blog/",
      url: "https://a.test/blog/",
      name: "Notes",
    });
    expect(
      blogPosting({
        headline: "Post",
        url: "https://a.test/p",
        datePublished: "2026-01-02",
        isPartOf: "https://a.test/",
      }).isPartOf,
    ).toEqual({
      "@type": "Blog",
      "@id": "https://a.test/",
      url: "https://a.test/",
    });
    expect(blogPosting({ headline: "Post", url: "https://a.test/p", datePublished: "2026-01-02" })).not.toHaveProperty(
      "isPartOf",
    );
  });

  it("builds a Blog with its posts", () => {
    const node = blog({
      name: "Notes",
      url: "https://a.test/blog/",
      description: "Notes from building software.",
      author: { name: "hmziq" },
      isPartOf: { url: "https://a.test/", name: "A" },
      posts: [
        {
          headline: "One",
          url: "https://a.test/blog/one",
          datePublished: "2026-01-02",
          isPartOf: "https://a.test/blog/",
        },
      ],
    });
    expect(node).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": "https://a.test/blog/",
      name: "Notes",
      author: { "@type": "Person", name: "hmziq" },
      isPartOf: { "@type": "WebSite", "@id": "https://a.test/", name: "A" },
    });
    const posts = node.blogPost as Record<string, unknown>[];
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({
      "@type": "BlogPosting",
      headline: "One",
      datePublished: "2026-01-02T00:00:00.000Z",
    });
    expect(posts[0]).not.toHaveProperty("@context");
    expect(posts[0]).not.toHaveProperty("isPartOf");
    expect(blog({ name: "Empty", url: "https://a.test/" })).toEqual({
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": "https://a.test/",
      name: "Empty",
      url: "https://a.test/",
    });
  });

  it("builds a CollectionPage with an item list and breadcrumbs", () => {
    const node = collectionPage({
      name: "Rust",
      url: "https://a.test/tags/rust/",
      isPartOf: { url: "https://a.test/blog/", type: "Blog" },
      breadcrumb: [
        { name: "Home", url: "https://a.test/" },
        { name: "Rust", url: "https://a.test/tags/rust/" },
      ],
      items: [
        { name: "One", url: "https://a.test/one" },
        { name: "Two", url: "https://a.test/two" },
      ],
    });
    expect(node).toMatchObject({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://a.test/tags/rust/",
      isPartOf: { "@type": "Blog", "@id": "https://a.test/blog/" },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { position: 1, name: "Home" },
          { position: 2, name: "Rust" },
        ],
      },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: 2,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "One", url: "https://a.test/one" },
          { "@type": "ListItem", position: 2, name: "Two", url: "https://a.test/two" },
        ],
      },
    });
    expect(collectionPage({ name: "All", url: "https://a.test/all" })).not.toHaveProperty("mainEntity");
    expect(collectionPage({ name: "All", url: "https://a.test/all", breadcrumb: [] })).not.toHaveProperty("breadcrumb");
  });
});
describe("faq, profile, and software builders", () => {
  it("builds a FAQPage with question and answer nodes", () => {
    const node = faqPage({
      url: "https://a.test/faq",
      name: "FAQ",
      inLanguage: "en",
      faqs: [{ question: "Cost?", answer: "Free." }],
    });
    expect(node).toMatchObject({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      name: "FAQ",
      inLanguage: "en",
      mainEntity: [{ "@type": "Question", name: "Cost?", acceptedAnswer: { "@type": "Answer", text: "Free." } }],
    });
  });

  it("builds a ProfilePage around the person", () => {
    const node = profilePage({ name: "hmziq", url: "https://hmziq.rs", description: "Builder" });
    expect(node).toMatchObject({
      "@type": "ProfilePage",
      "@id": "https://hmziq.rs",
      description: "Builder",
      mainEntity: { "@type": "Person", name: "hmziq", url: "https://hmziq.rs" },
    });
  });

  it("builds a SoftwareApplication with offers and a download url", () => {
    const node = softwareApplication({
      name: "Relay",
      url: "https://relay.example",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS",
      offers: { price: "0", priceCurrency: "USD" },
      downloadUrl: "https://relay.example/download",
      softwareVersion: "1.2.3",
      author: "hmziq",
    });
    expect(node).toMatchObject({
      "@type": "SoftwareApplication",
      name: "Relay",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: "https://relay.example/download",
      softwareVersion: "1.2.3",
      author: { "@type": "Person", name: "hmziq" },
    });
    expect(softwareApplication({ name: "Solo", url: "https://a.test" })).not.toHaveProperty("offers");
  });

  it("builds SoftwareSourceCode", () => {
    const node = softwareSourceCode({
      name: "Relay",
      url: "https://relay.example",
      codeRepository: "https://github.com/hmziqrs/relay",
      programmingLanguage: "Rust",
      author: { name: "hmziq" },
    });
    expect(node).toMatchObject({
      "@type": "SoftwareSourceCode",
      codeRepository: "https://github.com/hmziqrs/relay",
      programmingLanguage: "Rust",
      author: { "@type": "Person", name: "hmziq" },
    });
  });

  it("exports the promoted itemList as a top-level node", () => {
    expect(itemList([{ name: "One", url: "https://a.test/one" }])).toMatchObject({
      "@context": "https://schema.org",
      "@type": "ItemList",
      numberOfItems: 1,
      itemListElement: [{ "@type": "ListItem", position: 1, name: "One", url: "https://a.test/one" }],
    });
  });
});

describe("publisher, home, post, and docs json-ld", () => {
  const siteLike = {
    name: "Notes",
    url: "https://blog.example",
    description: "Writing",
    author: { name: "hmziq", url: "https://hmziq.rs" },
  };

  it("derives the publisher from the author, an explicit publisher, or the site", () => {
    expect(publisherFor(siteLike)).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "hmziq",
      url: "https://hmziq.rs",
    });
    expect(
      publisherFor({ ...siteLike, author: undefined, publisher: { name: "Blog", logo: "/icon.png" } }),
    ).toMatchObject({
      "@type": "Organization",
      name: "Blog",
      logo: { "@type": "ImageObject", url: "https://blog.example/icon.png" },
    });
    expect(publisherFor({ name: "Solo", url: "https://solo.example" })).toMatchObject({
      "@type": "Organization",
      name: "Solo",
      url: "https://solo.example/",
    });
  });

  it("builds home json-ld with a search action only for a search template", () => {
    const [publisher, home] = homeJsonLd(siteLike);
    expect(publisher?.["@type"]).toBe("Person");
    expect(home).toMatchObject({ "@type": "WebSite", name: "Notes", url: "https://blog.example/" });
    expect(home).not.toHaveProperty("potentialAction");

    const withSearch = homeJsonLd(siteLike, { locale: "ar", searchUrlTemplate: "/search?q={search_term_string}" });
    expect(withSearch[1]).toMatchObject({
      inLanguage: "ar",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: "https://blog.example/search?q={search_term_string}" },
        "query-input": "required name=search_term_string",
      },
    });
    const noPlaceholder = homeJsonLd(siteLike, { searchUrlTemplate: "https://blog.example/search" });
    expect(noPlaceholder[1]).not.toHaveProperty("potentialAction");
  });

  it("builds post json-ld with isPartOf, author, image, and breadcrumbs", () => {
    const [posting, crumbs] = postJsonLd(
      {
        slug: "hello",
        kind: "post",
        title: "Hello",
        description: "First",
        path: "/blog/hello/",
        locales: ["en"],
        body: "Body",
        date: "2026-01-02",
        topic: "Engineering",
        tags: ["rust"],
        cover: "/cover.jpg",
      },
      siteLike,
      { locale: "en" },
    );
    expect(posting).toMatchObject({
      "@type": "BlogPosting",
      headline: "Hello",
      url: "https://blog.example/blog/hello/",
      image: "https://blog.example/cover.jpg",
      datePublished: "2026-01-02T00:00:00.000Z",
      author: { "@type": "Person", name: "hmziq" },
      keywords: "rust",
      articleSection: "Engineering",
      inLanguage: "en",
      isPartOf: { "@type": "Blog", "@id": "https://blog.example/blog/", name: "Notes" },
    });
    expect(crumbs).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, name: "Notes", item: "https://blog.example/" },
        { position: 2, name: "Hello", item: "https://blog.example/blog/hello/" },
      ],
    });
    expect(() =>
      postJsonLd({ slug: "draft", kind: "page", title: "Draft", path: "/draft/", locales: ["en"], body: "" }, siteLike),
    ).toThrow("postJsonLd requires a date");
  });

  it("builds docs json-ld as a collection page from the crumbs", () => {
    const node = docsJsonLd(siteLike, [
      { name: "Docs", url: "/docs/" },
      { name: "Install", url: "/docs/install/" },
    ]);
    expect(node).toMatchObject({
      "@type": "CollectionPage",
      "@id": "https://blog.example/docs/install/",
      name: "Install",
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { position: 1, name: "Docs", item: "https://blog.example/docs/" },
          { position: 2, name: "Install", item: "https://blog.example/docs/install/" },
        ],
      },
    });
  });
});
