import type {} from "remark-rehype";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Root as MdastRoot } from "mdast";
import type { ElementContent, Root, RootContent } from "hast";

const entities: [RegExp, string][] = [
  [/&lt;/g, "<"],
  [/&gt;/g, ">"],
  [/&#123;/g, "{"],
  [/&#125;/g, "}"],
];

const decode = (value: string) =>
  entities.reduce((source, [entity, character]) => source.replace(entity, character), value);

export const fenceMetaRemark: Plugin<[], MdastRoot, MdastRoot> = () => (tree) => {
  visit(tree, "code", (node) => {
    if (node.meta) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, dataMeta: node.meta } };
    if (node.value) node.value = decode(node.value);
  });
};

export const fenceMetaRehype: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node) => {
    if (node.tagName !== "code" || typeof node.properties.dataMeta !== "string") return;
    node.data = { ...node.data, meta: node.properties.dataMeta };
    delete node.properties.dataMeta;
  });
};

const fenceChars: Record<string, string> = {
  "{": "&#123;",
  "}": "&#125;",
  "<": "&lt;",
  ">": "&gt;",
};

function escapeText(value: string): ElementContent[] {
  return value
    .split(/([{}<>])/)
    .filter(Boolean)
    .map((part): ElementContent =>
      Object.hasOwn(fenceChars, part)
        ? { type: "raw", value: fenceChars[part] ?? part }
        : { type: "text", value: part },
    );
}

function escapeChildren(node: { children?: Array<ElementContent | RootContent> }) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === "text" && child.value && /[{}<>]/.test(child.value)) return escapeText(child.value);
    if (child.type === "element") escapeChildren(child);
    return [child];
  });
}

export const fenceBracesRehype: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node) => {
    if (node.tagName !== "pre") return;
    escapeChildren(node);
  });
};

export const braceEscape: Plugin<[], Root> = () => (tree) => {
  escapeChildren(tree);
};
