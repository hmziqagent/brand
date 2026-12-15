import { describe, expect, it } from "vitest";
import { searchScore } from "../src/command-score.ts";

describe("searchScore", () => {
  it("keeps fuzzy matching for abbreviations", () => {
    expect(searchScore(["Command palette"], "cmd")).toBeGreaterThan(0);
    expect(searchScore(["Command palette"], "xyz")).toBe(0);
  });

  it("ranks a prefix above a scattered match", () => {
    expect(searchScore(["Settings"], "set")).toBeGreaterThan(searchScore(["Reset theme"], "set"));
  });

  it("matches every item for an empty query", () => {
    expect(searchScore(["Anything"], "  ")).toBe(1);
  });

  it("folds Arabic diacritics and alef forms", () => {
    expect(searchScore(["مَدْرَسَة"], "مدرسة")).toBeGreaterThan(0);
    expect(searchScore(["أحمد"], "احمد")).toBeGreaterThan(0);
  });

  it("folds Latin accents and case", () => {
    expect(searchScore(["Café menu"], "CAFE")).toBeGreaterThan(0);
  });
});
