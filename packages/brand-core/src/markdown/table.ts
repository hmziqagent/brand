import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Element, Properties, Root } from "hast";
import { focusRing } from "../recipes.ts";
import { el } from "./hast.ts";

const rowClass =
  "border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted hover:bg-transparent";
const headCellRest =
  "align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0 h-auto py-3 font-medium text-foreground px-3";
const nameCellClass = "p-2 [&:has([role=checkbox])]:pe-0 py-3 align-top px-3 whitespace-nowrap text-foreground";
const factCellClass =
  "p-2 [&:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground";
const containerClass = `relative w-full overflow-x-auto ${focusRing}`;

const alignClass = { center: "text-center", right: "text-end" } as const;
type Align = keyof typeof alignClass;

const isAlign = (value: string): value is Align => Object.hasOwn(alignClass, value);

function cellAlign(properties: Properties): Align | undefined {
  const fromStyle =
    typeof properties.style === "string"
      ? /(?:^|;)\s*text-align\s*:\s*([a-z]+)/i.exec(properties.style)?.[1]
      : undefined;
  const value = String(properties.align ?? fromStyle ?? "").toLowerCase();
  return isAlign(value) ? value : undefined;
}

function cellClass(tagName: string, column: number, align: Align | undefined): string {
  if (tagName === "th") return `${align ? alignClass[align] : "text-start"} ${headCellRest}`;
  const base = column === 0 ? nameCellClass : factCellClass;
  return align ? `${base} ${alignClass[align]}` : base;
}

function captionId(table: Element): string | undefined {
  const caption = table.children.find(
    (child): child is Element => child.type === "element" && child.tagName === "caption",
  );
  const id = caption?.properties.id;
  return typeof id === "string" && id ? id : undefined;
}

export const table: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node, index, parent) => {
    if (node.tagName !== "table" || index === undefined || !parent) return;
    const rows = node.children.filter(
      (child): child is Element => child.type === "element" && (child.tagName === "thead" || child.tagName === "tbody"),
    );
    if (!rows.some((row) => row.tagName === "thead")) return;

    node.properties = { ...node.properties, dataSlot: "table", class: "w-full caption-bottom text-sm" };
    for (const row of rows) {
      row.properties = {
        dataSlot: row.tagName === "thead" ? "table-header" : "table-body",
        class: row.tagName === "thead" ? "[&_tr]:border-b [&_tr]:border-foreground" : "[&_tr:last-child]:border-0",
      };
      visit(row, "element", (child) => {
        if (child.tagName !== "tr") return;
        child.properties = { dataSlot: "table-row", class: rowClass };
        let column = 0;
        for (const cell of child.children) {
          if (cell.type !== "element" || (cell.tagName !== "th" && cell.tagName !== "td")) continue;
          const align = cellAlign(cell.properties);
          cell.properties = {
            dataSlot: cell.tagName === "th" ? "table-head" : "table-cell",
            class: cellClass(cell.tagName, column, align),
          };
          column++;
        }
      });
    }
    const container: Properties = { dataSlot: "table-container", class: containerClass, tabIndex: 0 };
    const labelledBy = captionId(node);
    if (labelledBy) Object.assign(container, { role: "region", ariaLabelledBy: labelledBy });
    parent.children[index] = el("div", { dataSlot: "data-table" }, el("div", container, node));
  });
};
