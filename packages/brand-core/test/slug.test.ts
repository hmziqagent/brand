import { describe, expect, it } from "vitest";
import { slug, slugs } from "../src/scroll-spy.ts";
import { legalSectionIds } from "../src/legal-page.ts";

describe("slug", () => {
  it("keeps the ASCII output", () => {
    expect(slug("Hello, World!")).toBe("hello-world");
    expect(slug("  Setup: step 2  ")).toBe("setup-step-2");
  });

  it("keeps Arabic letters and digits", () => {
    expect(slug("جمع البيانات")).toBe("جمع-البيانات");
    expect(slug("الفصل ٣")).toBe("الفصل-٣");
  });

  it("keeps the marks of non-Latin scripts", () => {
    expect(slug("مَرْحَبًا بالعالم")).toBe("مَرْحَبًا-بالعالم");
  });

  it("folds the accents of Latin letters", () => {
    expect(slug("Café Crème")).toBe("cafe-creme");
  });

  it("lowercases with the given locale", () => {
    expect(slug("İSTANBUL", "tr")).toBe("istanbul");
  });

  it("returns an empty string when nothing is a letter or digit", () => {
    expect(slug("--- !!!")).toBe("");
  });
});

describe("slugs", () => {
  it("falls back to the section position when a slug is empty", () => {
    expect(slugs(["---", "Scope"])).toEqual(["section-1", "scope"]);
    expect(slugs(["جمع البيانات", "الفصل ٣"])).toEqual(["جمع-البيانات", "الفصل-٣"]);
  });

  it("falls back to the position when a slug is already used", () => {
    expect(slugs(["Scope", "Scope", "Scope!"])).toEqual(["scope", "section-2", "section-3"]);
  });

  it("skips a fallback that is already taken", () => {
    expect(slugs(["Section 2", "Scope", "Scope"])).toEqual(["section-2", "scope", "section-3"]);
  });
});

describe("legalSectionIds", () => {
  it("prefixes the document id and keeps every section distinct", () => {
    expect(
      legalSectionIds({
        id: "privacy",
        sections: [
          { title: "---", blocks: [] },
          { title: "Scope", blocks: [] },
          { title: "Scope", blocks: [] },
        ],
      }),
    ).toEqual(["privacy-section-1", "privacy-scope", "privacy-section-3"]);
  });

  it("uses the bare slugs when the document has no id", () => {
    expect(legalSectionIds({ sections: [{ title: "Scope", blocks: [] }] })).toEqual(["scope"]);
  });

  it("keeps an explicit section id", () => {
    expect(legalSectionIds({ id: "terms", sections: [{ id: "fees", title: "Pricing", blocks: [] }] })).toEqual([
      "terms-fees",
    ]);
  });
});
