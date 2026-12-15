import { describe, expect, it } from "vitest";
import { splitAccent } from "../src/accent";

describe("splitAccent", () => {
  it("keeps everything after the accent", () => {
    expect(splitAccent("Simple pricing for growing teams", "pricing")).toEqual({
      lead: "Simple ",
      hit: "pricing",
      tail: " for growing teams",
    });
  });

  it("returns the whole title as lead when there is no accent or it is not in the title", () => {
    expect(splitAccent("Pricing", undefined)).toEqual({ lead: "Pricing", hit: "", tail: "" });
    expect(splitAccent("Pricing", "")).toEqual({ lead: "Pricing", hit: "", tail: "" });
    expect(splitAccent("Pricing", "plans")).toEqual({ lead: "Pricing", hit: "", tail: "" });
  });

  it("splits an accent at the end of the title", () => {
    expect(splitAccent("Data in, views out.", "views out.")).toEqual({
      lead: "Data in, ",
      hit: "views out.",
      tail: "",
    });
  });
});
