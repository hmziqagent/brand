import { describe, expect, it } from "vitest";
import { z } from "zod";
import { blogSchema, createBlogSchema, createDocsSchema, docsSchema, isoDateString } from "../src/content-schemas";

const blog = {
  title: "Hello",
  description: "A post",
  date: "2026-09-18",
  category: "Engineering",
};

describe("isoDateString", () => {
  it("accepts ISO dates with an optional time and rejects impossible dates", () => {
    expect(isoDateString.safeParse("2026-09-18").success).toBe(true);
    expect(isoDateString.safeParse("2026-09-18T10:30:00Z").success).toBe(true);
    expect(isoDateString.safeParse("2026-13-01").success).toBe(false);
    expect(isoDateString.safeParse("18/09/2026").success).toBe(false);
  });
});

describe("blogSchema", () => {
  it("fills defaults for tags, cover_line_art and draft", () => {
    const parsed = blogSchema.parse(blog);
    expect(parsed.tags).toEqual([]);
    expect(parsed.cover_line_art).toBe(false);
    expect(parsed.draft).toBe(false);
  });

  it("requires its core fields and rejects unknown keys", () => {
    expect(blogSchema.safeParse({ ...blog, title: "" }).success).toBe(false);
    expect(blogSchema.safeParse({ ...blog, category: "" }).success).toBe(false);
    expect(blogSchema.safeParse({ ...blog, rogue: true }).success).toBe(false);
    expect(blogSchema.safeParse({ ...blog, cover: "not a path at all" }).success).toBe(false);
  });

  it("accepts relative and absolute covers and the line-art kinds", () => {
    expect(blogSchema.safeParse({ ...blog, cover: "/covers/a.png", art: "lanes" }).success).toBe(true);
    expect(blogSchema.safeParse({ ...blog, cover: "https://example.com/a.png" }).success).toBe(true);
    expect(blogSchema.safeParse({ ...blog, art: "bogus" }).success).toBe(false);
  });

  it("requires updated to be on or after date", () => {
    expect(blogSchema.safeParse({ ...blog, updated: "2026-09-17" }).success).toBe(false);
    expect(blogSchema.safeParse({ ...blog, updated: "2026-09-18" }).success).toBe(true);
  });

  it("lets a caller supply the cover schema, as Astro's image() does", () => {
    const schema = createBlogSchema({ image: z.object({ src: z.string() }) });
    expect(schema.safeParse({ ...blog, cover: { src: "/a.png" } }).success).toBe(true);
    expect(schema.safeParse({ ...blog, cover: "/a.png" }).success).toBe(false);
  });
});

describe("docsSchema", () => {
  it("fills the draft default and keeps order an integer from zero", () => {
    expect(docsSchema.parse({ title: "Guide", order: 2 }).draft).toBe(false);
    expect(docsSchema.safeParse({ title: "Guide", order: -1 }).success).toBe(false);
    expect(docsSchema.safeParse({ title: "Guide", order: 1.5 }).success).toBe(false);
  });

  it("treats desc as the deprecated lede alias and section as the group alias", () => {
    const byDesc = createDocsSchema().parse({ title: "Guide", order: 0, desc: "Old lede" });
    expect(byDesc.lede).toBe("Old lede");
    expect("desc" in byDesc).toBe(false);
    const bySection = docsSchema.parse({ title: "Guide", order: 0, section: "Start" });
    expect(bySection.group).toBe("Start");
    expect("section" in bySection).toBe(false);
  });

  it("rejects group and section together and unknown keys", () => {
    expect(docsSchema.safeParse({ title: "Guide", order: 0, group: "A", section: "B" }).success).toBe(false);
    expect(docsSchema.safeParse({ title: "Guide", order: 0, rogue: 1 }).success).toBe(false);
  });

  it("accepts an edit link or a boolean and ISO update stamps", () => {
    expect(
      docsSchema.safeParse({
        title: "Guide",
        order: 0,
        edit: true,
        updated: "2026-01-01",
        reviewed: "2026-01-02T00:00:00Z",
      }).success,
    ).toBe(true);
    expect(docsSchema.safeParse({ title: "Guide", order: 0, edit: "https://example.com/edit" }).success).toBe(true);
    expect(docsSchema.safeParse({ title: "Guide", order: 0, updated: "soon" }).success).toBe(false);
  });
});
