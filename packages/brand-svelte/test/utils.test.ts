import { describe, expect, it } from "bun:test";
import { typeSizes } from "@hmziqrs/brand-core/recipes";
import { cn, setBrandCn } from "../src/lib/brand-utils.ts";

describe("cn", () => {
  it("keeps a named type size next to a text color", () => {
    for (const size of typeSizes) {
      expect(cn(`text-${size} font-medium`, "text-foreground")).toBe(`text-${size} font-medium text-foreground`);
      expect(cn("text-primary", `text-${size}`)).toBe(`text-primary text-${size}`);
    }
  });

  it("still lets a later size win over an earlier one", () => {
    expect(cn("text-display", "text-sm")).toBe("text-sm");
    expect(cn("text-lg", "text-title")).toBe("text-title");
    expect(cn("text-section", "text-headline")).toBe("text-headline");
  });

  it("still merges colors and plain utilities", () => {
    expect(cn("text-primary", "text-muted-foreground")).toBe("text-muted-foreground");
    expect(cn("px-2 py-1", false, { "px-4": true })).toBe("py-1 px-4");
  });

  it("merges brand radius and shadow roles by default", () => {
    expect(cn("rounded-button", "rounded-control-inner")).toBe("rounded-control-inner");
    expect(cn("shadow-raised", "shadow-overlay")).toBe("shadow-overlay");
  });
});

describe("setBrandCn", () => {
  it("keeps consumer text roles as sizes so colours survive next to them", () => {
    setBrandCn({ text: ["h2", "caption"] });
    expect(cn("text-muted-foreground", "text-h2")).toBe("text-muted-foreground text-h2");
    expect(cn("text-sm text-muted-foreground", "text-caption")).toBe("text-muted-foreground text-caption");
    setBrandCn({});
  });

  it("merges consumer radius and shadow roles", () => {
    setBrandCn({ radius: ["card"], shadow: ["overlay"] });
    expect(cn("rounded-md", "rounded-card")).toBe("rounded-card");
    expect(cn("shadow-xs", "shadow-overlay")).toBe("shadow-overlay");
    setBrandCn({});
  });

  it("restores the kit roles when reset", () => {
    setBrandCn({ text: ["h2"] });
    setBrandCn({});
    for (const size of typeSizes) expect(cn("text-primary", `text-${size}`)).toBe(`text-primary text-${size}`);
  });
});
