import { describe, expect, test } from "bun:test";
import { controls } from "../src/rules/controls.ts";

describe("controls", () => {
  test("flags rounded-pill on button and input controls", () => {
    const src = `<button class="size-9 rounded-pill">x</button>\n<input class="h-9 rounded-pill" />`;
    expect(controls("a.svelte", src).map((f) => f.line)).toEqual([1, 2]);
  });

  test("allows rounded-pill on switches and badges", () => {
    const src = `<button role="switch" class="rounded-pill"></button>\n<span class="rounded-pill">tag</span>`;
    expect(controls("a.svelte", src)).toEqual([]);
  });
});
