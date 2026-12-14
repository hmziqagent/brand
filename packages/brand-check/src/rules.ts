import type { HtmlRule, SourceRule } from "./types.ts";

export const sourceRules: readonly SourceRule[] = [
  "colors",
  "motion",
  "controls",
  "labels",
  "above-h1",
  "scale",
  "scale-names",
  "classes",
  "comments",
  "suppressions",
];
export const optInRules: readonly SourceRule[] = ["comments"];
export const htmlRules: readonly HtmlRule[] = ["above-h1", "labels", "footer-form", "duplicate-lede"];
export const allRules = [
  "colors",
  "motion",
  "controls",
  "labels",
  "scale",
  "scale-names",
  "classes",
  "comments",
  "suppressions",
  "above-h1",
  "footer-form",
  "duplicate-lede",
] as const;
