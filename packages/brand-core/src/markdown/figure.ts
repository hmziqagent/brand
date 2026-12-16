import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Root } from "hast";
import { el, text } from "./hast.ts";

export const figure: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node, index, parent) => {
    if (node.tagName !== "p" || index === undefined || !parent) return;
    const meaningful = node.children.filter((child) => child.type !== "text" || child.value.trim() !== "");
    if (meaningful.length !== 1) return;
    const img = meaningful[0];
    if (!img || img.type !== "element" || img.tagName !== "img") return;
    img.properties.loading ??= "lazy";
    img.properties.decoding ??= "async";
    const title = typeof img.properties.title === "string" ? img.properties.title : "";
    if (title) delete img.properties.title;
    parent.children[index] = el(
      "figure",
      { dataSlot: "prose-figure" },
      img,
      ...(title ? [el("figcaption", {}, text(title))] : []),
    );
  });
};
