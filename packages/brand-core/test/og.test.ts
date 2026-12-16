import { describe, expect, it } from "vitest";
import { OG_HEIGHT, OG_SIZE, OG_WIDTH, ogCardFor, ogPathFor, renderOgPng, signedSiteFor, type OgCtx } from "../src/og";

const site = {
  name: "Notes",
  url: "https://blog.example",
  description: "Writing",
  symbol: "Nq",
};

describe("ogPathFor", () => {
  it("maps page paths to og image paths", () => {
    expect(ogPathFor("/")).toBe("/og.png");
    expect(ogPathFor("/blog/x/")).toBe("/og/blog/x.png");
    expect(ogPathFor("/blog/x")).toBe("/og/blog/x.png");
    expect(ogPathFor("/ar/blog/x/")).toBe("/og/ar/blog/x.png");
    expect(ogPathFor("blog/x/")).toBe("/og/blog/x.png");
  });
});

describe("OG_SIZE", () => {
  it("is the 1200 by 630 card size", () => {
    expect(OG_SIZE).toEqual({ width: 1200, height: 630 });
    expect(OG_WIDTH).toBe(1200);
    expect(OG_HEIGHT).toBe(630);
  });
});

describe("signedSiteFor", () => {
  it("wraps the signed site with host, wordmark, and byline", () => {
    expect(signedSiteFor({ ...site, wordmark: "notes", maker: "hmziq" })).toEqual({
      name: "notes",
      byline: "hmziq",
      symbol: "Nq",
      host: "blog.example",
    });
    expect(signedSiteFor({ name: "Blog", url: "https://blog.example/", maker: false }).symbol).toBe("Bl");
  });
});

describe("ogCardFor", () => {
  it("carries title, lede, date, path, and cover presence", () => {
    const card = ogCardFor(
      {
        title: "Hello",
        description: "First post",
        date: "2026-01-02T03:04:05Z",
        path: "/blog/hello/",
        cover: "/cover.jpg",
      },
      site,
    );
    expect(card).toMatchObject({
      width: 1200,
      height: 630,
      title: "Hello",
      lede: "First post",
      date: "2026-01-02",
      path: "/blog/hello",
      cover: true,
      hasCover: true,
    });
    expect(card.site.host).toBe("blog.example");

    const bare = ogCardFor({ title: "About", path: "/about/" }, site);
    expect(bare.hasCover).toBe(false);
    expect(bare.cover).toBe(false);
    expect(bare.lede).toBe("Writing");
  });

  it("falls back to the site name and an empty path for the home card", () => {
    const card = ogCardFor(null, site);
    expect(card.title).toBe("Notes");
    expect(card.path).toBe("");
  });
});

describe("renderOgPng", () => {
  it("delegates to the signed card renderer with an injected context", () => {
    const svgs: string[] = [];
    class FakeResvg {
      constructor(svg: string) {
        svgs.push(svg);
      }
      getBBox() {
        const text = /<text[^>]*>([^<]*)<\/text>/.exec(svgs.at(-1) ?? "")?.[1] ?? "";
        const size = Number(/font-size="([\d.]+)"/.exec(svgs.at(-1) ?? "")?.[1] ?? 16);
        return { x: 0, y: -size, width: Math.max(1, text.length) * size * 0.6, height: size * 1.4 };
      }
      render() {
        return { asPng: () => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]) };
      }
    }
    const ctx = {
      Resvg: FakeResvg,
      color: () => ({ rgb: [255, 255, 255] as [number, number, number], alpha: 1 }),
      svgPaint: (color: { alpha: number }, as?: "fill" | "stroke") =>
        as === "stroke" ? `stroke="#fff" stroke-opacity="${color.alpha}"` : `fill="#fff" fill-opacity="${color.alpha}"`,
    } as unknown as OgCtx;

    const card = ogCardFor({ title: "Hello world", description: "First post", path: "/blog/hello/" }, site);
    const png = renderOgPng(ctx, { background: "#000000", foreground: "#ffffff", brand: "#ff0000" }, site, card);
    expect(Buffer.isBuffer(png)).toBe(true);
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const rendered = svgs.at(-1) ?? "";
    expect(rendered).toContain("Hello world");
    expect(rendered).toContain("blog.example/blog/hello");
    expect(rendered).toContain('width="1200"');
    expect(rendered).toContain('height="630"');
  });
});
