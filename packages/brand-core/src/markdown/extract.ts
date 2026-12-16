import { visit } from "unist-util-visit";
import type { Content, Element, Root } from "hast";
import { readingMinutes } from "../content.ts";
import { createMarkdownProcessor, type BrandMarkdownOptions } from "./processor.ts";

export { assignHeadingIds, headingAnchor } from "./heading-anchor.ts";
export type { HeadingAnchorOptions } from "./heading-anchor.ts";

export type ExtractedHeading = {
  depth: number;
  id: string;
  slug: string;
  text: string;
};

export type ParsedMarkdown = {
  hast: Root;
  headings: ExtractedHeading[];
  excerpt: string;
  words: number;
  minutes: number;
};

const blockTags = new Set([
  "p",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "div",
  "section",
  "article",
  "tr",
  "figure",
  "figcaption",
]);

export function stripFrontmatter(source: string): string {
  return source.replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, "");
}

function classesOf(node: Element): string[] {
  const read = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string")
      : typeof value === "string"
        ? [value]
        : [];
  return [...read(node.properties.className), ...read(node.properties.class)];
}

function skipped(node: Element): boolean {
  if (node.tagName === "pre" || node.tagName === "script" || node.tagName === "style") return true;
  if (node.properties.dataSlot === "code-block") return true;
  const classes = classesOf(node);
  if (classes.includes("sr-only")) return true;
  return node.tagName === "a" && classes.includes("heading-anchor");
}

function plainText(node: Element | Root | Content, inPre = false): string {
  if (node.type === "text") return inPre ? "" : node.value;
  if (node.type === "root") return node.children.map((child) => plainText(child, inPre)).join(" ");
  if (node.type === "element") {
    if (skipped(node)) return "";
    const block = blockTags.has(node.tagName);
    const inner = node.children.map((child) => plainText(child, inPre)).join(block ? " " : "");
    return block ? ` ${inner} ` : inner;
  }
  return "";
}

export function headingsFromHast(tree: Root, depths: readonly number[] = [2, 3]): ExtractedHeading[] {
  const headings: ExtractedHeading[] = [];
  visit(tree, "element", (node) => {
    const depth = Number(node.tagName.slice(1));
    if (node.tagName[0] !== "h" || !depths.includes(depth)) return;
    const id = typeof node.properties.id === "string" ? node.properties.id : "";
    if (!id) return;
    const label = plainText(node).replace(/\s+/g, " ").trim();
    if (!label) return;
    headings.push({ depth, id, slug: id, text: label });
  });
  return headings;
}

function excerptOf(text: string): string {
  const plain = text.replace(/\s+/g, " ").trim();
  if (plain.length <= 160) return plain;
  const cut = plain.slice(0, 159);
  const at = cut.lastIndexOf(" ");
  return `${(at > 0 ? cut.slice(0, at) : cut).trimEnd()}\u2026`;
}

export async function parseMarkdown(source: string, options: BrandMarkdownOptions = {}): Promise<ParsedMarkdown> {
  const processor = createMarkdownProcessor(options);
  const body = stripFrontmatter(source);
  const hast = await processor.run(processor.parse(body));
  const text = plainText(hast);
  const words = text.split(/\s+/).filter(Boolean).length;
  return {
    hast,
    headings: headingsFromHast(hast),
    excerpt: excerptOf(text),
    words,
    minutes: readingMinutes(words),
  };
}
