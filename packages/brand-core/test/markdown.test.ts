import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { callout } from "../src/markdown/callout";
import { codeMeta, parseFenceMeta } from "../src/markdown/code-meta";
import { assignHeadingIds, headingAnchor } from "../src/markdown/heading-anchor";
import { table } from "../src/markdown/table";
import { figure } from "../src/markdown/figure";
import { createMarkdownProcessor } from "../src/markdown/processor";
import { parseMarkdown, headingsFromHast } from "../src/markdown/extract";
import { canonicalLang, brandLangs } from "../src/markdown/langs";
import { el, text } from "../src/markdown/hast";
import type { Root } from "hast";

let sample = "";

const render = (source: string) =>
  unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(headingAnchor)
    .use(callout)
    .use(codeMeta)
    .use(table)
    .use(figure)
    .use(rehypeStringify)
    .process(source)
    .then(String);

beforeAll(async () => {
  sample = await render(readFileSync(fileURLToPath(new URL("./sample.md", import.meta.url)), "utf8"));
});

describe("headingAnchor", () => {
  it("anchors h2 and h3 with the slug of their text and a permalink", () => {
    expect(sample).toContain(
      '<h2 id="framework">Framework<a class="heading-anchor" href="#framework"><span class="sr-only"></span>#</a></h2>',
    );
    expect(sample).toContain(
      '<h3 id="why-not-the-others">Why not the others<a class="heading-anchor" href="#why-not-the-others"><span class="sr-only"></span>#</a></h3>',
    );
  });

  it("slugs the whole heading, inline code included", () => {
    expect(sample).toContain(
      '<h3 id="what-a-text-fence-is-for">What a <code>text</code> fence is for<a class="heading-anchor" href="#what-a-text-fence-is-for"><span class="sr-only"></span>#</a></h3>',
    );
  });

  it("leaves the page's own title alone", () => {
    expect(sample).toContain("<h1>The sample post</h1>");
    expect(sample).not.toContain("<h1 id");
  });

  it("numbers repeated texts the github-slugger way, so no two anchors share an id", async () => {
    const html = await render("## Setup\nfirst\n\n## Setup\nsecond\n\n### Setup\nthird\n\n#### Setup\nfourth\n");
    expect(html).toContain('<h2 id="setup">Setup<a class="heading-anchor" href="#setup">');
    expect(html).toContain('<h2 id="setup-1">Setup<a class="heading-anchor" href="#setup-1">');
    expect(html).toContain('<h3 id="setup-2">Setup<a class="heading-anchor" href="#setup-2">');
    expect(html).toContain('<h4 id="setup-3">Setup<a class="heading-anchor" href="#setup-3">');
  });
});

describe("callout", () => {
  it("renders [!NOTE] as the Notice, info tone, with the title from the marker line", () => {
    expect(sample).toContain(
      '<div data-slot="alert" role="note" class="group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*=&#x27;size-&#x27;])]:size-4 text-card-foreground bg-transparent border-info/40 *:[svg]:text-info"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-info" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><div data-slot="alert-title" class="font-medium group-has-[>svg]/alert:col-start-2 [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground">Publish from the laptop</div><div data-slot="alert-description" class="text-sm text-balance text-muted-foreground md:text-pretty [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground [&#x26;_p:not(:last-child)]:mb-4"><p>The whole site is a folder of Markdown. If the laptop works, the site works.</p></div></div>',
    );
  });

  it("renders [!TIP] and [!IMPORTANT] in the info tone, with the marker's own word when no title is given", () => {
    expect(sample).toContain(">Tip</div>");
    expect(sample).toContain(">One worker on the free plan</div>");
    expect((sample.match(/border-info\/40/g) ?? []).length).toBe(3);
    expect(sample).toContain(
      '<div data-slot="alert-description" class="text-sm text-balance text-muted-foreground md:text-pretty [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground [&#x26;_p:not(:last-child)]:mb-4"><p>Wrap the command in <code>bunx</code> and nothing is ever installed.</p></div>',
    );
  });

  it("renders [!WARNING] as the warning tone, with the alert triangle", () => {
    expect(sample).toContain(
      '<div data-slot="alert" role="note" class="group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*=&#x27;size-&#x27;])]:size-4 text-card-foreground bg-transparent border-warning/40 *:[svg]:text-warning"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-triangle-alert lucide-alert-triangle" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg><div data-slot="alert-title" class="font-medium group-has-[>svg]/alert:col-start-2 [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground">Cache rules bite</div>',
    );
  });

  it("renders [!CAUTION] as the destructive tone, with the octagon", () => {
    expect(sample).toContain(
      '<div data-slot="alert" role="note" class="group/alert relative grid w-full gap-1 rounded-control border px-4 py-3 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*=&#x27;size-&#x27;])]:size-4 text-card-foreground bg-transparent border-destructive/40 *:[svg]:text-destructive"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-octagon-alert lucide-alert-octagon" aria-hidden="true"><path d="M12 16h.01"></path><path d="M12 8v4"></path><path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"></path></svg><div data-slot="alert-title" class="font-medium group-has-[>svg]/alert:col-start-2 [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground">No secrets in the repo</div><div data-slot="alert-description" class="text-sm text-balance text-muted-foreground md:text-pretty [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground [&#x26;_p:not(:last-child)]:mb-4"><p>The <code>.env</code> file stays out of git. Secrets live in the dashboard.</p></div></div>',
    );
  });

  it("leaves a quote without a marker a quote", () => {
    expect(sample).toContain("<blockquote>\n<p>Third attempt at a personal blog. This one stuck.</p>\n</blockquote>");
    expect(sample.match(/<blockquote>/g)).toHaveLength(1);
  });

  it("drops a hard break ending the marker line, so the body starts clean", async () => {
    const spaces = await render("> [!TIP] Title\u0020\u0020\n> Body line.\n");
    const backslash = await render("> [!TIP] Title\\\n> Body line.\n");
    for (const html of [spaces, backslash]) {
      expect(html).toContain(
        '<div data-slot="alert-title" class="font-medium group-has-[>svg]/alert:col-start-2 [&#x26;_a]:underline [&#x26;_a]:underline-offset-3 [&#x26;_a]:hover:text-foreground">Title</div>',
      );
      expect(html).toContain("<p>Body line.</p>");
      expect(html).not.toContain("<br>");
    }
  });
});

describe("codeMeta", () => {
  it("renders a titled fence as the CodeBlock: the label bar with a copy button, then highlighted lines", () => {
    expect(sample).toContain(
      '<span class="text-xs text-muted-foreground">Deploy the blog</span><button type="button" data-slot="copy-button" aria-label="Copy code" data-copy-text="bun run deploy" class="shrink-0"><svg',
    );
    expect(sample).toContain(
      '<span class="code-line" data-line="1"><span style="color:var(--code-token-function)">bun</span><span style="color:var(--code-foreground)"> </span><span style="color:var(--code-token-string)">run</span><span style="color:var(--code-foreground)"> </span><span style="color:var(--code-token-string)">deploy</span></span></code></pre></div>',
    );
  });

  it("renders an untitled fence with an empty-label bar, per-line spans and --code-* colors", () => {
    expect(sample).toContain('<span></span><button type="button" data-slot="copy-button" aria-label="Copy code"');
    expect(sample).toContain(
      '<span class="code-line" data-line="1"><span style="color:var(--code-token-keyword)">fn</span><span style="color:var(--code-foreground)"> </span><span style="color:var(--code-token-function)">main</span><span style="color:var(--code-foreground)">() {</span></span>',
    );
    expect(sample).toContain(
      '<span class="code-line" data-line="4"><span style="color:var(--code-foreground)">}</span></span></code></pre></div>',
    );
  });

  it("renders a text fence as unhighlighted lines", () => {
    expect(sample).toContain(
      '<span class="code-line" data-line="1"><span>hello from the lab</span></span></code></pre></div>',
    );
  });

  it("marks highlighted source lines from the fence meta", async () => {
    const html = await render("```ts {1,3}\nconst a = 1;\nconst b = 2;\nconst c = 3;\n```\n");
    expect(html).toContain('<span class="code-line" data-line="1" data-highlighted="true">');
    expect(html).toContain('<span class="code-line" data-line="2">');
    expect(html).toContain('<span class="code-line" data-line="3" data-highlighted="true">');
  });

  it("marks added and removed lines in a diff fence", async () => {
    const html = await render("```diff\n+added\n-removed\n context\n```\n");
    expect(html).toContain('<span class="code-line" data-line="1" data-diff="add">');
    expect(html).toContain('<span class="code-line" data-line="2" data-diff="remove">');
    expect(html).toContain('<span class="code-line" data-line="3">');
  });

  it("falls back to plain lines for an unknown language and canonicalizes aliases", async () => {
    const html = await render("```watlang\nplain here\n```\n\n```sh\necho hi\n```\n");
    expect(html).toContain('<span class="code-line" data-line="1"><span>plain here</span></span>');
    expect(html).toContain('<span class="code-line" data-line="1"><span style="color:');
  });

  it("parses fence meta titles and line ranges", () => {
    expect(parseFenceMeta('title="Deploy the blog" {1,3}')).toEqual({
      title: "Deploy the blog",
      highlight: [1, 3],
      ranges: [
        [1, 1],
        [3, 3],
      ],
    });
    expect(parseFenceMeta("{2-4} title='X y'")).toEqual({ title: "X y", highlight: [2, 3, 4], ranges: [[2, 4]] });
    expect(parseFenceMeta(undefined)).toEqual({ highlight: [], ranges: [] });
    expect(parseFenceMeta("title=plain {3-1, 2}")).toEqual({
      title: "plain",
      highlight: [2, 3],
      ranges: [
        [3, 3],
        [2, 2],
      ],
    });
  });
});

describe("table", () => {
  it("renders the table as the DataTable's lines style, the first column the name column", () => {
    expect(sample).toContain(
      '<div data-slot="data-table"><div data-slot="table-container" class="relative w-full overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50" tabindex="0"><table data-slot="table" class="w-full caption-bottom text-sm">\n<thead data-slot="table-header" class="[&#x26;_tr]:border-b [&#x26;_tr]:border-foreground">\n<tr data-slot="table-row" class="border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted hover:bg-transparent">\n<th data-slot="table-head" class="text-start align-middle whitespace-nowrap [&#x26;:has([role=checkbox])]:pe-0 h-auto py-3 font-medium text-foreground px-3">Token</th>\n<th data-slot="table-head" class="text-center align-middle whitespace-nowrap [&#x26;:has([role=checkbox])]:pe-0 h-auto py-3 font-medium text-foreground px-3">Kind</th>\n<th data-slot="table-head" class="text-start align-middle whitespace-nowrap [&#x26;:has([role=checkbox])]:pe-0 h-auto py-3 font-medium text-foreground px-3">Where it lands</th>\n</tr>\n</thead>\n<tbody data-slot="table-body" class="[&#x26;_tr:last-child]:border-0">\n<tr data-slot="table-row" class="border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted hover:bg-transparent">\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 whitespace-nowrap text-foreground"><code>--code-foreground</code></td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground text-center">color</td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground">plain code text</td>\n</tr>\n<tr data-slot="table-row" class="border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted hover:bg-transparent">\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 whitespace-nowrap text-foreground"><code>--code-token-keyword</code></td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground text-center">color</td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground">keywords and operators</td>\n</tr>\n<tr data-slot="table-row" class="border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted hover:bg-transparent">\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 whitespace-nowrap text-foreground"><code>--code-token-string</code></td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground text-center">color</td>\n<td data-slot="table-cell" class="p-2 [&#x26;:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground">strings and chars</td>\n</tr>\n</tbody>\n</table></div></div>',
    );
  });

  it("turns the delimiter row's alignment into a class, never an align attribute or a style", () => {
    expect(sample).not.toContain('align="center"');
    expect(sample).not.toContain("text-align");
  });

  const cellClasses = (html: string, tag: "th" | "td") =>
    [...html.matchAll(new RegExp(`<${tag} data-slot="table-[a-z]+" class="([^"]*)"`, "g"))].map((match) =>
      (match[1] ?? "").replaceAll("&#x26;", "&"),
    );
  const alignOf = (classes: string) =>
    classes.includes("text-end")
      ? "right"
      : classes.includes("text-center")
        ? "center"
        : classes.includes("text-start")
          ? "left"
          : "none";

  it("aligns centered and right columns on both the head and the body cells", async () => {
    const html = await render("| Left | Center | Right | Plain |\n| :--- | :---: | ---: | --- |\n| a | b | c | d |\n");
    expect(cellClasses(html, "th").map(alignOf)).toEqual(["left", "center", "right", "left"]);
    expect(cellClasses(html, "td").map(alignOf)).toEqual(["none", "center", "right", "none"]);
    expect(html).not.toContain("align=");
    expect(html).not.toContain("style=");
  });

  it("keeps today's cell classes for a table without alignment", async () => {
    const plain = await render("| Left | Plain | Plain |\n| :--- | --- | --- |\n| a | b | c |\n");
    expect(cellClasses(plain, "th")).toEqual(
      Array.from(
        { length: 3 },
        () =>
          "text-start align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0 h-auto py-3 font-medium text-foreground px-3",
      ),
    );
    expect(cellClasses(plain, "td")).toEqual([
      "p-2 [&:has([role=checkbox])]:pe-0 py-3 align-top px-3 whitespace-nowrap text-foreground",
      "p-2 [&:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground",
      "p-2 [&:has([role=checkbox])]:pe-0 py-3 align-top px-3 min-w-36 whitespace-normal text-muted-foreground",
    ]);
  });

  it("lets a keyboard reach the scroll container, with the kit's focus ring", async () => {
    const html = await render("| A | B |\n| --- | --- |\n| a | b |\n");
    expect(html).toContain(
      '<div data-slot="table-container" class="relative w-full overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50" tabindex="0"><table',
    );
    expect(html).not.toContain('role="');
    expect(html).not.toContain("aria-label");
  });

  it("names the scroll region after the table's caption when the caption has an id", async () => {
    const tree: Root = {
      type: "root",
      children: [
        el(
          "table",
          {},
          el("caption", { id: "sizes" }, text("Sizes")),
          el("thead", {}, el("tr", {}, el("th", {}, text("A")))),
          el("tbody", {}, el("tr", {}, el("td", {}, text("a")))),
        ),
      ],
    };
    const processor = unified().use(table).use(rehypeStringify);
    const html = processor.stringify(await processor.run(tree));
    expect(html).toContain('tabindex="0" role="region" aria-labelledby="sizes"><table');
  });
});

describe("the rows that need no plugin", () => {
  it("renders text and links for the Prose to dress, and a lone image as a figure", () => {
    expect(sample).toContain(
      '<p>A link to <a href="https://blog.hmziq.rs">the lab</a> and an image for the cover:</p>',
    );
    expect(sample).toContain(
      '<figure data-slot="prose-figure"><img src="/covers/desk-at-night.png" alt="Monochrome line art of a desk at night" loading="lazy" decoding="async"></figure>',
    );
  });

  it("renders lists, nested and ordered", () => {
    expect(sample).toContain(
      "<ul>\n<li>Write in Markdown, deploy from the laptop</li>\n<li>No client bundle beyond what a page asks for\n<ul>\n<li>Comments stay out until readers ask twice</li>\n</ul>\n</li>\n<li>Own the words and the layout</li>\n</ul>",
    );
    expect(sample).toContain("<ol>\n<li>Sketch the post</li>\n<li>Ship it</li>\n<li>Fix the typos live</li>\n</ol>");
  });

  it("leaves no marker or fence language behind", () => {
    expect(sample).not.toContain("[!");
    expect(sample).not.toContain("language-");
  });
});
describe("assignHeadingIds", () => {
  it("dedups repeated texts the github-slugger way", () => {
    expect(assignHeadingIds(["Setup", "Setup", "Other", "Setup"])).toEqual(["setup", "setup-1", "other", "setup-2"]);
  });

  it("leaves empty texts without an id", () => {
    expect(assignHeadingIds(["", "  "] as string[])).toEqual(["", ""]);
    expect(assignHeadingIds(["Café"])).toEqual(["cafe"]);
  });
});

describe("canonicalLang", () => {
  it("maps the known aliases and keeps canonical names", () => {
    expect(canonicalLang("sh")).toBe("bash");
    expect(canonicalLang("shell")).toBe("bash");
    expect(canonicalLang("zsh")).toBe("bash");
    expect(canonicalLang("yml")).toBe("yaml");
    expect(canonicalLang("md")).toBe("markdown");
    expect(canonicalLang("ts")).toBe("typescript");
    expect(canonicalLang("js")).toBe("javascript");
    expect(canonicalLang("py")).toBe("python");
    expect(canonicalLang("rs")).toBe("rust");
    expect(canonicalLang("bat")).toBe("batch");
    expect(canonicalLang("cmd")).toBe("batch");
    expect(canonicalLang("ps1")).toBe("powershell");
    expect(canonicalLang("txt")).toBe("plaintext");
    expect(canonicalLang("text")).toBe("plaintext");
    expect(canonicalLang("")).toBe("plaintext");
    expect(canonicalLang("BASH")).toBe("bash");
    expect(canonicalLang("svelte")).toBe("svelte");
  });

  it("ships the brand grammars", () => {
    expect(brandLangs.length).toBeGreaterThanOrEqual(25);
  });
});

describe("createMarkdownProcessor", () => {
  const renderBrand = (source: string, options?: Parameters<typeof createMarkdownProcessor>[0]) =>
    createMarkdownProcessor(options).use(rehypeStringify, { allowDangerousHtml: true }).process(source).then(String);

  it("sanitizes raw html out of the input", async () => {
    const html = await renderBrand("Before.\n\n<script>alert(1)</script>\n\nAfter <b>bold</b> text.\n");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("alert(1)");
    expect(html).toContain("After bold text.");
  });

  it("escapes braces in text to entities", async () => {
    const html = await renderBrand("Some {braces} here.\n");
    expect(html).toContain("Some &#123;braces&#125; here.");
    expect(html).not.toContain("{braces}");
  });

  it("renders directives as alerts, steps and plain containers", async () => {
    const html = await renderBrand(
      ":::note[Custom note]\nBody **bold**.\n:::\n\n:::warning\nCareful now.\n:::\n\n:::steps\n- first step\n- second step\n:::\n\n:::customthing\nKeep me.\n:::\n",
    );
    expect(html).toContain('data-slot="alert"');
    expect(html).toContain(">Custom note</div>");
    expect(html).toContain(">Warning</div>");
    expect(html).toContain('<ol data-slot="steps"><li>first step</li><li>second step</li></ol>');
    expect(html).toContain('<div data-directive="customthing"><p>Keep me.</p></div>');
  });

  it("does not let a directive label leak into an alert body twice", async () => {
    const html = await renderBrand(":::tip[Only here]\nThe body.\n:::\n");
    expect((html.match(/Only here/g) ?? []).length).toBe(1);
    expect(html).toContain("<p>The body.</p>");
  });

  it("turns an image title into a figcaption and lazy-loads lone images", async () => {
    const html = await renderBrand('![Alt text](/cover.png "A caption")\n\nText with ![inline](/small.png) image.\n');
    expect(html).toContain(
      '<figure data-slot="prose-figure"><img src="/cover.png" alt="Alt text" loading="lazy" decoding="async"><figcaption>A caption</figcaption></figure>',
    );
    expect(html).toContain('<p>Text with <img src="/small.png" alt="inline"> image.</p>');
  });

  it("uses the copy and heading labels from its options", async () => {
    const html = await renderBrand('## Part\n\n```bash title="Run"\necho hi\n```\n', {
      copyLabel: "Copy snippet",
      headingLabel: "Section link",
    });
    expect(html).toContain('aria-label="Copy snippet"');
    expect(html).toContain('<span class="sr-only">Section link</span>#</a>');
  });
});

describe("parseMarkdown", () => {
  it("strips frontmatter and extracts headings, excerpt, words and minutes", async () => {
    const parsed = await parseMarkdown(
      '---\ntitle: Hidden\n---\n# Hello\n\n## Part one\n\nSome words here {with} braces.\n\n```bash title="Run first"\nsecret fence words\n```\n\n## Part one\n\nMore prose follows.\n',
    );
    expect(parsed.headings).toEqual([
      { depth: 2, id: "part-one", slug: "part-one", text: "Part one" },
      { depth: 2, id: "part-one-1", slug: "part-one-1", text: "Part one" },
    ]);
    expect(parsed.excerpt).not.toContain("Hidden");
    expect(parsed.excerpt).not.toContain("secret");
    expect(parsed.words).toBe(13);
    expect(parsed.minutes).toBe(1);
    expect(parsed.hast.type).toBe("root");
  });

  it("keeps headingsFromHast to the requested depths", async () => {
    const parsed = await parseMarkdown("# Top\n\n## Second\n\n### Third\n\n#### Fourth\n");
    expect(headingsFromHast(parsed.hast).map((h) => h.depth)).toEqual([2, 3]);
    expect(headingsFromHast(parsed.hast, [2, 3, 4]).map((h) => h.id)).toEqual(["second", "third", "fourth"]);
  });

  it("caps the excerpt at 160 characters", async () => {
    const parsed = await parseMarkdown(`${"word ".repeat(80)}\n`);
    expect(parsed.excerpt.length).toBeLessThanOrEqual(160);
    expect(parsed.excerpt.endsWith("\u2026")).toBe(true);
  });
});
