import { describe, expect, test } from "bun:test";
import { message, suppressions } from "../src/rules/suppressions.ts";

const found = (file: string, source: string) => suppressions(file, source, { bin: false });

describe("suppressions rule", () => {
  test("allows @ts-expect-error with a description", () => {
    const source = [
      "// @ts-expect-error: the upstream type is wrong",
      "// @ts-expect-error the upstream type is wrong",
      "// @ts-expect-error:no space after the colon",
    ].join("\n");

    expect(found("a.ts", source)).toEqual([]);
  });

  test("keeps bare @ts-expect-error, @ts-ignore and @ts-nocheck", () => {
    const source = ["// @ts-expect-error", "// @ts-expect-error:", "// @ts-ignore", "// @ts-nocheck"].join("\n");

    expect(found("a.ts", source).map((finding) => finding.line)).toEqual([1, 2, 3, 4]);
  });

  test("allows the exact @vite-ignore pragma and flags suffixed forms", () => {
    const source = [
      "const a = import(/* @vite-ignore */ url)",
      "const b = import(/* @vite-ignore because reasons */ url)",
    ].join("\n");

    expect(found("a.ts", source).map((finding) => finding.line)).toEqual([2]);
  });

  test("points at the consumer brand config", () => {
    expect(message).toContain('brand.config.ts or package.json "brand"');
  });
});
