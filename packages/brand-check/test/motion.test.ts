import { describe, expect, test } from "bun:test";
import { motion } from "../src/rules/motion.ts";

describe("motion: overlays fade only", () => {
  test("flags zoom on any file", () => {
    const src = '<div class="data-open:animate-in data-open:zoom-in-95 fade-in-0"></div>';
    expect(motion("popover-content.svelte", src).map((f) => f.snippet)).toEqual(["data-open:zoom-in-95"]);
  });

  test("flags edge slides on overlays and allows them in sheets and drawers", () => {
    const src = 'class="data-[side=top]:slide-in-from-bottom-2 motion-safe:slide-in-from-bottom-2"';
    expect(motion("ui/popover/popover-content.svelte", src)).toHaveLength(2);
    expect(motion("ui/sheet/sheet-content.svelte", src)).toEqual([]);
    expect(motion("ui/drawer.svelte", src)).toEqual([]);
  });

  test("fade classes pass", () => {
    expect(motion("dialog.svelte", 'class="animate-in fade-in-0 data-closed:animate-out"')).toEqual([]);
  });
});
