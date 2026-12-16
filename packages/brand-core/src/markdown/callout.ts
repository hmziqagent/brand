import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Element, ElementContent, Root } from "hast";
import { el, text } from "./hast.ts";

const alertClasses = {
  info: "group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*='size-'])]:size-4 text-card-foreground bg-transparent border-info/40 *:[svg]:text-info",
  warning:
    "group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*='size-'])]:size-4 text-card-foreground bg-transparent border-warning/40 *:[svg]:text-warning",
  destructive:
    "group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*='size-'])]:size-4 text-card-foreground bg-transparent border-destructive/40 *:[svg]:text-destructive",
} as const;

const titleClass =
  "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground";

const descriptionClass =
  "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4";

function icon(paths: ElementContent[], name: string) {
  return el(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: `lucide lucide-${name}`,
      ariaHidden: "true",
    },
    ...paths,
  );
}

const icons = {
  info: () =>
    icon(
      [el("circle", { cx: "12", cy: "12", r: "10" }), el("path", { d: "M12 16v-4" }), el("path", { d: "M12 8h.01" })],
      "info",
    ),
  warning: () =>
    icon(
      [
        el("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }),
        el("path", { d: "M12 9v4" }),
        el("path", { d: "M12 17h.01" }),
      ],
      "triangle-alert lucide-alert-triangle",
    ),
  destructive: () =>
    icon(
      [
        el("path", { d: "M12 16h.01" }),
        el("path", { d: "M12 8v4" }),
        el("path", {
          d: "M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z",
        }),
      ],
      "octagon-alert lucide-alert-octagon",
    ),
} as const;

const kinds = {
  NOTE: { tone: "info", title: "Note", icon: icons.info },
  TIP: { tone: "info", title: "Tip", icon: icons.info },
  IMPORTANT: { tone: "info", title: "Important", icon: icons.info },
  WARNING: { tone: "warning", title: "Warning", icon: icons.warning },
  CAUTION: { tone: "destructive", title: "Caution", icon: icons.destructive },
} as const;

const marker = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*([^\n]*)(?:\n([\s\S]*))?$/;

type Callout = {
  first: Element;
  kind: (typeof kinds)[keyof typeof kinds];
  kindName: keyof typeof kinds;
  title: string;
  rest: string;
};

function calloutMatch(node: Element): Callout | undefined {
  if (node.tagName !== "blockquote") return undefined;
  const blocks = node.children.filter((child) => child.type !== "text" || child.value.trim() !== "");
  const first = blocks[0];
  if (!first || first.type !== "element" || first.tagName !== "p") return undefined;
  const lead = first.children[0];
  if (!lead || lead.type !== "text") return undefined;
  const match = marker.exec(lead.value);
  if (!match) return undefined;
  const [, word, ownTitle = "", rest] = match;
  const kind = kinds[word as keyof typeof kinds];
  const title = ownTitle.trim() || kind.title;
  return { first, kind, kindName: word as keyof typeof kinds, title, rest: rest ?? "" };
}

function clearLead(first: Element, rest: string) {
  const lead = first.children[0];
  if (lead?.type !== "text") return;
  if (rest) {
    lead.value = rest;
    return;
  }
  const at = first.children.indexOf(lead);
  let take = 1;
  const br = first.children[at + 1];
  if (br?.type === "element" && br.tagName === "br") {
    take = 2;
    const newline = first.children[at + 2];
    if (newline?.type === "text" && newline.value.trim() === "") take = 3;
  }
  first.children.splice(at, take);
}

function calloutBody(first: Element, blocks: ElementContent[]): ElementContent[] {
  const restOfQuote = blocks.slice(1);
  if (first.children.length === 0) return restOfQuote;
  return [first, ...restOfQuote];
}

export function alertElement(kindName: string, title: string, body: ElementContent[]): Element | undefined {
  const kind = kinds[kindName.toUpperCase() as keyof typeof kinds];
  if (!kind) return undefined;
  return el(
    "div",
    { dataSlot: "alert", role: "note", class: alertClasses[kind.tone] },
    kind.icon(),
    el("div", { dataSlot: "alert-title", class: titleClass }, text(title.trim() || kind.title)),
    ...(body.length > 0 ? [el("div", { dataSlot: "alert-description", class: descriptionClass }, ...body)] : []),
  );
}

function renderCallout(node: Element, callout: Callout) {
  clearLead(callout.first, callout.rest);
  const blocks = node.children.filter((child) => child.type !== "text" || child.value.trim() !== "");
  const body = calloutBody(callout.first, blocks);
  const alert = alertElement(callout.kindName, callout.title, body);
  if (!alert) return;
  node.tagName = alert.tagName;
  node.properties = alert.properties;
  node.children = alert.children;
}

export const callout: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node) => {
    const match = calloutMatch(node);
    if (match) renderCallout(node, match);
  });
};
