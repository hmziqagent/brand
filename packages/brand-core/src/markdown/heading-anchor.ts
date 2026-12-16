import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Element, Root } from "hast";
import { slug } from "../scroll-spy.ts";
import { el, text, textOf } from "./hast.ts";

export type HeadingAnchorOptions = {
  locale?: string;
  label?: string;
  headingLabel?: string;
};

export function assignHeadingIds(texts: readonly string[], locale?: string): string[] {
  const seen = new Map<string, number>();
  return texts.map((value) => {
    const base = slug(value, locale);
    if (!base) return "";
    const nth = seen.get(base) ?? 0;
    seen.set(base, nth + 1);
    return nth > 0 ? `${base}-${nth}` : base;
  });
}

function anchorLink(id: string, label: string): Element {
  return el("a", { class: "heading-anchor", href: `#${id}` }, el("span", { class: "sr-only" }, text(label)), text("#"));
}

export const headingAnchor: Plugin<[HeadingAnchorOptions?], Root> = function (options) {
  const label = options?.label ?? options?.headingLabel ?? "";
  return (tree) => {
    const headings: Element[] = [];
    visit(tree, "element", (node) => {
      if (node.tagName === "h2" || node.tagName === "h3" || node.tagName === "h4") headings.push(node);
    });
    const ids = assignHeadingIds(
      headings.map((node) => textOf(node)),
      options?.locale,
    );
    headings.forEach((node, index) => {
      const id = ids[index] ?? "";
      if (!id) return;
      node.properties.id ??= id;
      const existing = typeof node.properties.id === "string" && node.properties.id ? node.properties.id : id;
      node.children.push(anchorLink(existing, label));
    });
  };
};
