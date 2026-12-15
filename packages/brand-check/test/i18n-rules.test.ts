import { describe, expect, test } from "bun:test";
import { intl, literalText, localeLinks, messages, rtl } from "../src/rules/i18n.ts";

const snippets = (found: { snippet?: string }[]) => found.map((finding) => finding.snippet);

describe("literal-text", () => {
  test("finds text nodes, text attributes and prose defaults", () => {
    const source = [
      '<script lang="ts">',
      '  let { label = "Search the docs" } = $props();',
      "</script>",
      '<button aria-label="Close menu">Save changes</button>',
      '<input placeholder="Your email" />',
    ].join("\n");
    const byText = (a: string | undefined, b: string | undefined) => (a ?? "").localeCompare(b ?? "", "en");
    expect(snippets(literalText("a.svelte", source)).toSorted(byText)).toEqual(
      ["Search the docs", 'aria-label="Close menu"', "Save changes", 'placeholder="Your email"'].toSorted(byText),
    );
  });

  test("leaves messages, expressions, brand names and code alone", () => {
    const source = [
      "<p>{brandkit_common_copy()}</p>",
      "<span>GitHub</span>",
      "<span>v{version}</span>",
      '<div class="flex gap-2">{open ? "x" : "y"}</div>',
      '<a href="/docs">{label}</a>',
      '<svelte:window onkeydown={(event) => event.key === "Escape" && close()} />',
      '<CodeBlock label="Svelte" />',
    ].join("\n");
    expect(literalText("a.svelte", source)).toEqual([]);
  });

  test("reads Astro ternaries and comparisons as code, not text", () => {
    const source = [
      "---",
      'const { items, variant = "list" } = Astro.props;',
      "---",
      '{variant === "list" ? (',
      "  <ul>{items.map((item) => <li>{item}</li>)}</ul>",
      ") : (",
      "  <p>{items.length}</p>",
      ")}",
    ].join("\n");
    expect(literalText("a.astro", source)).toEqual([]);
  });

  test("skips code blocks and ignores comments", () => {
    const source = ["<!-- Some note -->", "<pre><code>npm run build please</code></pre>"].join("\n");
    expect(literalText("a.svelte", source)).toEqual([]);
  });
});

describe("rtl", () => {
  test("flags physical classes and suggests the logical one", () => {
    const found = rtl("a.svelte", '<div class="ml-4 pr-2 text-left border-l rounded-tr-md left-0"></div>');
    expect(snippets(found)).toEqual(["ml-4", "pr-2", "text-left", "border-l", "rounded-tr-md", "left-0"]);
  });

  test("accepts logical classes, rtl: variants and centring", () => {
    const source =
      '<div class="ms-4 pe-2 text-start border-s rtl:left-auto left-1/2 -translate-x-1/2 data-[side=left]:pr-2"></div>';
    expect(rtl("a.svelte", source)).toEqual([]);
  });

  test("leaves explicit physical placement APIs alone", () => {
    const source = [
      '<div class="data-[side=left]:left-0 data-[position=top-right]:right-4 group-data-[vaul-drawer-direction=right]/drawer-content:border-l"></div>',
      '<div class="[[data-side=left][data-collapsible=offcanvas]_&]:-right-2 left-[50%] translate-x-[-50%]"></div>',
    ].join("\n");
    expect(rtl("a.svelte", source)).toEqual([]);
  });

  test("wants an rtl: counterpart for directed gradients", () => {
    expect(snippets(rtl("a.svelte", '<div class="bg-linear-to-r"></div>'))).toEqual(["bg-linear-to-r"]);
    expect(rtl("a.svelte", '<div class="bg-linear-to-r rtl:bg-linear-to-l"></div>')).toEqual([]);
  });
});

describe("intl", () => {
  test("flags en-US and locale-less formatting", () => {
    const source = [
      'const a = new Intl.NumberFormat("en-US").format(1);',
      "const b = value.toLocaleString();",
      "const c = new Intl.DateTimeFormat().format(date);",
      "const d = a.localeCompare(b);",
    ].join("\n");
    expect(intl("a.ts", source)).toHaveLength(4);
  });

  test("accepts an explicit locale", () => {
    const source = [
      "const a = new Intl.NumberFormat(locale).format(1);",
      "const b = value.toLocaleString(locale);",
      "const d = a.localeCompare(b, locale);",
    ].join("\n");
    expect(intl("a.ts", source)).toEqual([]);
  });
});

describe("messages", () => {
  test("flags the barrel and module-scope calls", () => {
    const source = ['<script lang="ts">', '  import { m } from "$paraglide/messages.js";', "</script>"].join("\n");
    expect(messages("a.svelte", source).length).toBeGreaterThan(0);
  });

  test("accepts one module per message called while rendering", () => {
    const source = [
      '<script lang="ts">',
      '  import { brandkit_common_copy } from "$paraglide/messages/brandkit_common_copy.js";',
      "  const label = $derived(brandkit_common_copy());",
      "</script>",
    ].join("\n");
    expect(messages("a.svelte", source)).toEqual([]);
  });
});

describe("locale-links", () => {
  test("flags hand-built locale prefixes", () => {
    expect(localeLinks("a.svelte", '<a href="/ar/docs">x</a>').length).toBeGreaterThan(0);
    expect(localeLinks("a.svelte", "<a href={`/${locale}/docs`}>x</a>").length).toBeGreaterThan(0);
  });

  test("accepts the link helper", () => {
    expect(localeLinks("a.svelte", '<a href={localizeHref("/docs")}>x</a>')).toEqual([]);
  });

  test("exempts the routing helper that builds the prefix itself", () => {
    const source = "export const prefix = (locale: string) => `/${locale}`;\nconst home = '/' + locale;";
    expect(localeLinks("packages/brand-core/src/i18n/routing.ts", source)).toEqual([]);
    expect(localeLinks("packages/brand-core/src/i18n/other.ts", source).length).toBeGreaterThan(0);
  });
});
