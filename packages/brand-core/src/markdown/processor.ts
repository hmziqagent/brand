import { unified } from "unified";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkDirective from "remark-directive";
import remarkRehype from "remark-rehype";
import rehypeSanitize, { defaultSchema, type Options as SanitizeOptions } from "rehype-sanitize";
import { callout } from "./callout.ts";
import { codeMeta, type CodeMetaOptions } from "./code-meta.ts";
import { brandDirectiveHandlers } from "./directive.ts";
import { figure } from "./figure.ts";
import { headingAnchor, type HeadingAnchorOptions } from "./heading-anchor.ts";
import { braceEscape, fenceMetaRehype, fenceMetaRemark } from "./meta.ts";
import { table } from "./table.ts";
import type { LanguageInput } from "shiki/core";

export type BrandMarkdownOptions = {
  langs?: LanguageInput[];
  locale?: string;
  copyLabel?: string;
  headingLabel?: string;
};

const sanitizeSchema: SanitizeOptions = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "svg", "path", "circle", "rect"],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "class", "className", "data*", "role"],
    svg: [
      "ariaHidden",
      "class",
      "className",
      "fill",
      "height",
      "stroke",
      "stroke-linecap",
      "stroke-linejoin",
      "stroke-width",
      "strokeLinecap",
      "strokeWidth",
      "viewBox",
      "width",
      "xmlns",
    ],
    path: ["className", "d"],
    circle: ["className", "cx", "cy", "r"],
    rect: ["className", "height", "rx", "ry", "width", "x", "y"],
  },
};

export function brandRemarkPlugins(options?: BrandMarkdownOptions) {
  void options;
  return [remarkGfm, remarkDirective, fenceMetaRemark] as const;
}

export type BrandRehypePluginEntry =
  | typeof fenceMetaRehype
  | typeof rehypeSanitize
  | readonly [typeof rehypeSanitize, SanitizeOptions]
  | readonly [typeof headingAnchor, HeadingAnchorOptions]
  | readonly [typeof codeMeta, CodeMetaOptions];

export function brandRehypePlugins(options: BrandMarkdownOptions = {}): BrandRehypePluginEntry[] {
  return [
    fenceMetaRehype,
    [rehypeSanitize, sanitizeSchema] as const,
    [headingAnchor, { locale: options.locale, label: options.headingLabel }] as const,
    callout,
    [codeMeta, { langs: options.langs, copyLabel: options.copyLabel }] as const,
    table,
    figure,
    braceEscape,
  ] as const;
}

export function createMarkdownProcessor(options: BrandMarkdownOptions = {}) {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(fenceMetaRemark)
    .use(remarkRehype, { allowDangerousHtml: false, handlers: brandDirectiveHandlers })
    .use(fenceMetaRehype)
    .use(rehypeSanitize, sanitizeSchema)
    .use(headingAnchor, { locale: options.locale, label: options.headingLabel })
    .use(callout)
    .use(codeMeta, { langs: options.langs, copyLabel: options.copyLabel })
    .use(table)
    .use(figure)
    .use(braceEscape);
}
