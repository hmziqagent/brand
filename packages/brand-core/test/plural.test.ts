import { describe, expect, it } from "vitest";
import { pickPlural, pluralTemplates, pluralTemplatesAttr } from "../src/i18n/plural";

const en = (count: number) => (count === 1 ? `Show the ${count} change` : `Show all ${count} changes`);
const ar = (count: number) =>
  count === 0
    ? "لا تغييرات"
    : count === 1
      ? "عرض تغيير واحد"
      : count === 2
        ? "عرض تغييرين"
        : count % 100 >= 3 && count % 100 <= 10
          ? `عرض ${count} تغييرات`
          : `عرض ${count} تغييرًا`;

describe("pluralTemplates", () => {
  it("keeps one template per plural category with the count as a slot", () => {
    expect(pluralTemplates(en, "en")).toEqual({ one: "Show the {count} change", other: "Show all {count} changes" });
  });

  it("covers every Arabic category, including the ones without a number", () => {
    const templates = pluralTemplates(ar, "ar");
    expect(Object.keys(templates).toSorted()).toEqual(["few", "many", "one", "other", "two", "zero"]);
    expect(templates.two).toBe("عرض تغييرين");
    expect(templates.few).toBe("عرض {count} تغييرات");
  });
});

describe("pickPlural", () => {
  it("picks the category for the count and fills it in", () => {
    const attr = pluralTemplatesAttr(ar, "ar");
    expect(pickPlural(attr, 2, "ar")).toBe("عرض تغييرين");
    expect(pickPlural(attr, 7, "ar")).toBe("عرض 7 تغييرات");
    expect(pickPlural(attr, 11, "ar")).toBe("عرض 11 تغييرًا");
    expect(pickPlural(pluralTemplatesAttr(en, "en"), 1, "en")).toBe("Show the 1 change");
  });

  it("treats a plain string as the one template", () => {
    expect(pickPlural("Open all {count}", 4, "en")).toBe("Open all 4");
    expect(pickPlural(undefined, 4, "en")).toBe("");
  });
});
