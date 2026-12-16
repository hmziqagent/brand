import { describe, expect, test } from "bun:test";
import { radiusNesting } from "../src/rules/radius.ts";

describe("radius-nesting", () => {
  test("flags a same-radius control inside a padded toolbar", () => {
    const source = '<div class="rounded-control border p-1"><button class="rounded-control">One</button></div>';
    const found = radiusNesting("a.svelte", source);
    expect(found).toHaveLength(1);
    expect(found[0]?.message).toContain("rounded-control-inner");
  });

  test("accepts the concentric inner token", () => {
    const source = '<div class="rounded-control border p-1"><button class="rounded-control-inner">One</button></div>';
    expect(radiusNesting("a.svelte", source)).toEqual([]);
  });

  test("flags a control inside a padded card with the card inset", () => {
    const source = '<div class="rounded-card border p-2"><button class="rounded-control">One</button></div>';
    const found = radiusNesting("a.astro", source);
    expect(found).toHaveLength(1);
    expect(found[0]?.message).toContain("rounded-card-inner");
  });

  test("accepts inner tokens matched to the padding", () => {
    expect(
      radiusNesting(
        "a.svelte",
        '<div class="rounded-overlay border p-1"><button class="rounded-overlay-inner">One</button></div>',
      ),
    ).toEqual([]);
    expect(
      radiusNesting(
        "a.svelte",
        '<div class="rounded-card border p-2"><button class="rounded-card-inner">One</button></div>',
      ),
    ).toEqual([]);
  });

  test("leaves full, pill, chip and decorative shapes alone", () => {
    const source =
      '<div class="rounded-control border p-1"><span class="rounded-full"></span><span class="rounded-chip"></span></div><div class="rounded-control p-2"><span class="rounded-full"></span></div>';
    expect(radiusNesting("a.svelte", source)).toEqual([]);
  });

  test("checks self-closing component markup", () => {
    const source = '<div class="rounded-card border p-2"><Button class="rounded-card" /></div>';
    const found = radiusNesting("a.astro", source);
    expect(found).toHaveLength(1);
    expect(found[0]?.message).toContain("rounded-card-inner");
  });

  test("requires both sides to have a role radius", () => {
    const source = '<div class="p-1"><button class="rounded-control">One</button></div>';
    expect(radiusNesting("a.svelte", source)).toEqual([]);
  });
});
