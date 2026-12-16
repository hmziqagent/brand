import { describe, expect, it } from "vitest";
import {
  groupTranslations,
  isPublished,
  parseLocaleSuffix,
  prevNext,
  readingMinutes,
  readingTimeLabel,
  relatedPosts,
  toPostItem,
} from "../src/content";

describe("readingMinutes", () => {
  it("rounds up at 200 words per minute and never below one for real text", () => {
    expect(readingMinutes(0)).toBe(0);
    expect(readingMinutes(1)).toBe(1);
    expect(readingMinutes(200)).toBe(1);
    expect(readingMinutes(201)).toBe(2);
    expect(readingMinutes(400)).toBe(2);
    expect(readingMinutes(100, 50)).toBe(2);
  });
});

describe("readingTimeLabel", () => {
  it("formats minutes with Intl units for the locale", () => {
    expect(readingTimeLabel(1, "en")).toBe("1 minute");
    expect(readingTimeLabel(3, "en")).toBe("3 minutes");
    expect(readingTimeLabel(2, "ar")).not.toBe("2 minutes");
    expect(readingTimeLabel(2, "not a locale!!")).toBe("2 minutes");
  });
});

describe("relatedPosts", () => {
  const posts = [
    { id: "a", tags: ["rust", "web"], category: "Engineering", date: "2026-01-03" },
    { id: "b", tags: ["rust"], category: "Notes", date: "2026-01-02" },
    { id: "c", tags: ["cooking"], category: "Engineering", date: "2026-01-04" },
    { id: "d", tags: ["web", "rust"], category: "Engineering", date: "2026-01-01" },
    { id: "e", tags: ["cooking"], category: "Food", date: "2026-01-05" },
  ];

  it("scores shared tags double and a shared category single, newest first on ties", () => {
    const related = relatedPosts(posts, { id: "self", tags: ["rust", "web"], category: "Engineering" }, 10);
    expect(related.map((p) => p.id)).toEqual(["a", "d", "b", "c"]);
  });

  it("excludes the post itself, unrelated posts and respects the limit", () => {
    expect(
      relatedPosts(posts, { id: "a", tags: ["rust", "web"], category: "Engineering" }).map((p) => p.id),
    ).not.toContain("a");
    expect(
      relatedPosts(posts, { id: "self", tags: ["rust", "web"], category: "Engineering" }, 2).map((p) => p.id),
    ).toEqual(["a", "d"]);
    expect(relatedPosts(posts, { id: "self", tags: ["rust"], category: "Engineering" }, 0)).toEqual([]);
  });
});

describe("prevNext", () => {
  const sorted = [{ id: "one" }, { id: "two" }, { id: "three" }];

  it("returns the neighbours in sorted order with open ends", () => {
    expect(prevNext(sorted, "one")).toEqual({ next: { id: "two" } });
    expect(prevNext(sorted, "two")).toEqual({ prev: { id: "one" }, next: { id: "three" } });
    expect(prevNext(sorted, "three")).toEqual({ prev: { id: "two" } });
    expect(prevNext(sorted, "missing")).toEqual({});
  });
});

describe("parseLocaleSuffix", () => {
  it("reads a locale suffix after the slug", () => {
    expect(parseLocaleSuffix("my-post.en.md")).toEqual({ slug: "my-post", locale: "en" });
    expect(parseLocaleSuffix("my-post.ar.md")).toEqual({ slug: "my-post", locale: "ar" });
    expect(parseLocaleSuffix("blog/my-post.ar.mdx")).toEqual({ slug: "blog/my-post", locale: "ar" });
  });

  it("reads a locale folder prefix", () => {
    expect(parseLocaleSuffix("en/my-post.md")).toEqual({ slug: "my-post", locale: "en" });
    expect(parseLocaleSuffix("ar/blog/my-post.md")).toEqual({ slug: "blog/my-post", locale: "ar" });
  });

  it("leaves unlocalized ids whole", () => {
    expect(parseLocaleSuffix("my-post.md")).toEqual({ slug: "my-post" });
    expect(parseLocaleSuffix("notes.v2.md")).toEqual({ slug: "notes.v2" });
  });
});

describe("groupTranslations", () => {
  it("groups entries by slug with their locales keyed", () => {
    const en = { id: "hello.en.md", title: "Hello" };
    const ar = { id: "hello.ar.md", title: "Marhaba" };
    const plain = { id: "solo.md", title: "Solo" };
    const groups = groupTranslations([ar, plain, en]);
    expect(groups.map((g) => g.slug)).toEqual(["hello", "solo"]);
    expect(groups[0]?.byLocale).toEqual({ ar, en });
    expect(groups[0]?.entries).toEqual([ar, en]);
    expect(groups[1]?.byLocale).toEqual({});
  });

  it("prefers an explicit locale over the suffix", () => {
    const entry = { id: "hello.md", locale: "ar" };
    expect(groupTranslations([entry])[0]?.byLocale).toEqual({ ar: entry });
  });
});

describe("isPublished", () => {
  it("hides drafts unless they are asked for", () => {
    expect(isPublished({})).toBe(true);
    expect(isPublished({ draft: false })).toBe(true);
    expect(isPublished({ draft: true })).toBe(false);
    expect(isPublished({ draft: true }, true)).toBe(true);
  });
});

describe("toPostItem", () => {
  it("maps frontmatter to the post item shape", () => {
    const item = toPostItem(
      {
        id: "hello",
        title: "Hello",
        description: "A summary line",
        date: "2026-09-18",
        updated: "2026-09-20",
        category: "Engineering",
        tags: ["rust"],
        cover: "/covers/hello.png",
        cover_alt: "Line art of a desk",
        cover_line_art: true,
        minutes: 4,
      },
      { locale: "en", href: "/blog/hello" },
    );
    expect(item).toEqual({
      id: "hello",
      title: "Hello",
      summary: "A summary line",
      date: "2026-09-18T00:00:00.000Z",
      updated: "2026-09-20T00:00:00.000Z",
      minutes: 4,
      topic: "Engineering",
      tags: ["rust"],
      href: "/blog/hello",
      cover: { src: "/covers/hello.png", alt: "Line art of a desk", lineArt: true },
      locale: "en",
    });
  });

  it("accepts a cover object and a href builder, falling back to summary and topic", () => {
    const item = toPostItem(
      {
        slug: "plain",
        title: "Plain",
        summary: "Short",
        date: new Date("2026-01-02T00:00:00Z"),
        topic: "Notes",
        cover: { src: "/c.png", width: 800, height: 450 },
      },
      { href: (entry) => `/posts/${entry.slug}` },
    );
    expect(item.summary).toBe("Short");
    expect(item.topic).toBe("Notes");
    expect(item.href).toBe("/posts/plain");
    expect(item.cover).toEqual({ src: "/c.png", alt: "", width: 800, height: 450 });
    expect(item.date).toBe("2026-01-02T00:00:00.000Z");
  });
});
