import type { Element, ElementContent } from "hast";
import { alertElement } from "./callout.ts";
import { el } from "./hast.ts";

export type DirectiveNode = {
  type: "containerDirective";
  name: string;
  attributes?: Record<string, string | undefined>;
  children: Array<{
    type: string;
    value?: string;
    data?: { directiveLabel?: boolean };
    children?: DirectiveNode["children"];
  }>;
};

export type DirectiveState = {
  all(node: never): ElementContent[];
};

const alertNames: Record<string, string> = {
  note: "NOTE",
  tip: "TIP",
  important: "IMPORTANT",
  warning: "WARNING",
  caution: "CAUTION",
};

function textOf(node: DirectiveNode["children"][number]): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

function splitLabel(node: DirectiveNode): { title: string; body: DirectiveNode } {
  const [first, ...rest] = node.children;
  if (first?.data?.directiveLabel) {
    return { title: textOf(first).trim(), body: { ...node, children: rest } };
  }
  return { title: "", body: node };
}

function stepsList(children: ElementContent[]): Element {
  const items: Element[] = [];
  for (const child of children) {
    if (child.type === "text" && child.value.trim() === "") continue;
    if (child.type === "element" && (child.tagName === "ol" || child.tagName === "ul")) {
      items.push(...child.children.filter((item): item is Element => item.type === "element" && item.tagName === "li"));
    } else if (child.type === "element") {
      items.push(el("li", {}, child));
    } else {
      items.push(el("li", {}, child));
    }
  }
  return el("ol", { dataSlot: "steps" }, ...items);
}

export function containerDirectiveHandler(state: DirectiveState, node: DirectiveNode): Element {
  const name = node.name.toLowerCase();
  const { title: label, body } = splitLabel(node);
  if (name === "steps") {
    return stepsList(state.all(body as never));
  }
  const alertName = alertNames[name];
  if (alertName) {
    const alert = alertElement(alertName, node.attributes?.title ?? label, state.all(body as never));
    if (alert) return alert;
  }
  const properties: Element["properties"] = { dataDirective: name };
  if (node.attributes?.id) properties.id = node.attributes.id;
  if (node.attributes?.class) properties.className = node.attributes.class.split(/\s+/).filter(Boolean);
  return el("div", properties, ...state.all(node as never));
}

export const brandDirectiveHandlers = {
  containerDirective: containerDirectiveHandler,
};
