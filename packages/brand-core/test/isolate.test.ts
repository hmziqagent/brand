import { describe, expect, it } from "vitest";
import { isolate } from "../src/i18n/format";

describe("isolate", () => {
  it("wraps text in first-strong and pop-directional isolates", () => {
    expect(isolate("Ahmed")).toBe("\u2068Ahmed\u2069");
    expect(isolate("")).toBe("\u2068\u2069");
  });

  it("keeps the wrapped text intact", () => {
    expect(isolate("محمد")).toBe(`\u2068محمد\u2069`);
  });
});
