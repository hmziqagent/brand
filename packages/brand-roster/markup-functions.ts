export type FixtureRenderer = { push(html: string): void };

export type LineTabsItem = {
  value: string;
  label: string;
  count?: number;
  content: (renderer: FixtureRenderer) => void;
};

const lineTabs: LineTabsItem[] = [
  {
    value: "overview",
    label: "Overview",
    count: 3,
    content: (renderer) => {
      renderer.push("<p>Shipping notes for this release.</p>");
    },
  },
  {
    value: "activity",
    label: "Activity",
    content: (renderer) => {
      renderer.push("<p>Two people reviewed the draft today.</p>");
    },
  },
];

const docsHrefForSlug = (slug: string) => "/docs/" + slug;

export const markupFunctions = { lineTabs, docsHrefForSlug } as const;
export type MarkupFunctionName = keyof typeof markupFunctions;

export function markupFunction(name: string): (typeof markupFunctions)[MarkupFunctionName] {
  if (!Object.hasOwn(markupFunctions, name)) throw new Error(`Unknown markup function ${name}.`);
  return markupFunctions[name as MarkupFunctionName];
}
