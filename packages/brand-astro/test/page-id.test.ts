import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { pageId } from "../src/brand-utils.ts";
import { startRenderer, type RenderOptions, type Renderer } from "./render.ts";

let renderer: Renderer | null = null;

beforeAll(async () => {
  renderer = await startRenderer();
});
afterAll(async () => {
  await renderer?.close();
});

function render(path: string, options: RenderOptions = {}): Promise<string> {
  if (!renderer) throw new Error("the render server did not start");
  return renderer.render(path, options);
}

const ids = (html: string) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);

const pieces: [string, Record<string, unknown>][] = [
  ["components/consent-banner.astro", {}],
  [
    "components/line-tabs.astro",
    {
      tabs: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
    },
  ],
  ["components/newsletter-form.astro", {}],
  ["components/code-block.astro", { code: "bun add x" }],
];

describe("pageId", () => {
  it("counts per page and per prefix", () => {
    const page = {};
    expect([pageId(page, "consent"), pageId(page, "consent"), pageId(page, "line-tabs")]).toEqual([
      "consent-1",
      "consent-2",
      "line-tabs-1",
    ]);
    expect(pageId({}, "consent")).toBe("consent-1");
  });
});

describe("element ids in rendered pieces", () => {
  it("come out the same on every render", async () => {
    for (const [path, props] of pieces) {
      const first = await render(path, { props });
      expect(ids(first).length).toBeGreaterThan(0);
      expect(await render(path, { props })).toBe(first);
    }
  });

  it("differ between two instances on one page", async () => {
    for (const [path, props] of pieces) {
      const locals = {};
      const page = (await render(path, { props, locals })) + (await render(path, { props, locals }));
      const found = ids(page);
      expect(new Set(found).size).toBe(found.length);
    }
  });

  it("still take an explicit uid", async () => {
    const html = await render("components/newsletter-form.astro", { props: { uid: "signup" } });
    expect(ids(html)).toContain("signup-email");
  });
});
