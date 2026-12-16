import { describe, expect, test } from "bun:test";
import { blankComments } from "../src/classes.ts";
import { normalizeComment, tokenizeComments, unseenSince } from "../src/comments.ts";
import { comments } from "../src/rules/comments.ts";

const scan = (file: string, source: string | readonly string[]) =>
  tokenizeComments(file, typeof source === "string" ? source : source.join("\n"));

const shape = (file: string, source: string | readonly string[]) =>
  scan(file, source).map(({ kind, line, text }) => ({ kind, line, text }));

describe("tokenizeComments", () => {
  describe("TypeScript", () => {
    test("finds line and block comments with exact spans", () => {
      const source = ["// leading note", "const a = 1 /* inline */", "const b = 2"].join("\n");
      const found = scan("a.ts", source);

      expect(shape("a.ts", source)).toEqual([
        { kind: "line", line: 1, text: "// leading note" },
        { kind: "block", line: 2, text: "/* inline */" },
      ]);
      expect(found.map((comment) => source.slice(comment.start, comment.end))).toEqual(
        found.map((comment) => comment.text),
      );
      expect(found[1]?.start).toBe(source.indexOf("/*"));
      expect(found[1]?.end).toBe(source.indexOf("*/") + 2);
    });

    test("ignores comment markers in strings and template literals", () => {
      const source = [
        'const a = "https://example.com"',
        "const b = '/* not a comment */'",
        "const c = `https://example.com/${a}`",
        'const d = "escaped \\" // still a string"',
      ].join("\n");

      expect(scan("a.ts", source)).toEqual([]);
    });

    test("finds comments inside template interpolations only", () => {
      const source = "const t = `a ${/* one */ x} b ${y /* two */} c`";
      expect(shape("a.ts", source)).toEqual([
        { kind: "block", line: 1, text: "/* one */" },
        { kind: "block", line: 1, text: "/* two */" },
      ]);
    });

    test("does not mistake regex literals or division for comments", () => {
      const source = [
        "const re = /https?:\\/\\//g",
        "const cls = /[/]\\/\\//",
        "const division = total / count / 2",
        "return /\\/\\*/.test(value)",
      ].join("\n");

      expect(scan("a.ts", source)).toEqual([]);
    });

    test("still finds a trailing comment after a string holding a url", () => {
      const source = 'const url = "https://x" // trailing note';
      expect(shape("a.ts", source)).toEqual([{ kind: "line", line: 1, text: "// trailing note" }]);
    });

    test("marks a leading hashbang as its own kind", () => {
      const found = scan("bin.ts", "#!/usr/bin/env bun\n// note");
      expect(found.map(({ kind, line, text }) => ({ kind, line, text }))).toEqual([
        { kind: "shebang", line: 1, text: "#!/usr/bin/env bun" },
        { kind: "line", line: 2, text: "// note" },
      ]);
    });
  });

  describe("TSX", () => {
    test("ignores jsx text and attributes, keeps comments in expressions", () => {
      const source = [
        "export const View = () => (",
        '  <div title="// not a comment">',
        "    hello // text, not a comment",
        "    {/* real comment */}",
        "    <span>{/* nested */}</span>",
        '    <img src="//cdn.example.com/x.png" />',
        "  </div>",
        ")",
      ].join("\n");

      expect(shape("a.tsx", source)).toEqual([
        { kind: "block", line: 4, text: "/* real comment */" },
        { kind: "block", line: 5, text: "/* nested */" },
      ]);
    });

    test("handles self-closing and void jsx elements", () => {
      const source = ['const a = <img src="//cdn.example.com/x.png" />', 'const b = <input value="a // b" />'].join(
        "\n",
      );
      expect(scan("a.tsx", source)).toEqual([]);
    });
  });

  describe("CSS", () => {
    test("finds block comments, including multiline ones", () => {
      const source = [
        "/* first",
        "   second */",
        ".a { color: red; }",
        '.b { background: url(https://example.com/x.png); content: "/* not a comment */"; }',
        ".c { background: url(//cdn.example.com/x.png); }",
        '.d::before { content: "a\\"/*b*/"; }',
        '.e { content: "//"; } /* tail */',
      ].join("\n");

      expect(shape("a.css", source)).toEqual([
        { kind: "block", line: 1, text: "/* first\n   second */" },
        { kind: "block", line: 7, text: "/* tail */" },
      ]);
    });

    test("does not treat url protocols as line comments", () => {
      const source = [
        ".a { background: url(https://example.com/x.png); }",
        ".b { background: url(//cdn.example.com/x.png); }",
      ].join("\n");
      expect(scan("a.css", source)).toEqual([]);
    });
  });

  describe("HTML", () => {
    test("finds html comments and code comments in inline script and style", () => {
      const source = [
        "<!doctype html>",
        "<!-- top",
        "     note -->",
        "<p>hello <!-- inline --> world</p>",
        "<script>",
        "  // script note",
        '  const a = "<!-- not html -->"',
        "</script>",
        "<style>",
        "  /* style note */",
        "</style>",
        "<p>Use // and /* text */ literally</p>",
        "<div>{/* still text */}</div>",
      ].join("\n");

      expect(shape("a.html", source)).toEqual([
        { kind: "html", line: 2, text: "<!-- top\n     note -->" },
        { kind: "html", line: 4, text: "<!-- inline -->" },
        { kind: "line", line: 6, text: "// script note" },
        { kind: "block", line: 10, text: "/* style note */" },
      ]);
    });

    test("recognizes script and style tag names case-insensitively", () => {
      const source = ["<SCRIPT>// js</SCRIPT>", "<STYLE>/* css */</STYLE>"].join("\n");
      expect(shape("a.html", source)).toEqual([
        { kind: "line", line: 1, text: "// js" },
        { kind: "block", line: 2, text: "/* css */" },
      ]);
    });
  });

  describe("Svelte", () => {
    test("finds comments in script, markup, style and template expressions", () => {
      const source = [
        '<script lang="ts">',
        "  // setup note",
        "  const a = 1",
        "</script>",
        "",
        "<!-- markup note -->",
        "",
        "<style>",
        "  /* style note */",
        "</style>",
        "",
        "<p>Use // and /* text */ literally</p>",
        "{#if a}",
        "  {/* branch note */}",
        "{/if}",
      ].join("\n");

      expect(shape("a.svelte", source)).toEqual([
        { kind: "line", line: 2, text: "// setup note" },
        { kind: "html", line: 6, text: "<!-- markup note -->" },
        { kind: "block", line: 9, text: "/* style note */" },
        { kind: "block", line: 14, text: "/* branch note */" },
      ]);
    });

    test("ignores comment markers inside expression strings", () => {
      const source = [
        '<p class={ok ? "a // b" : "c"}>{value /* inline */}</p>',
        '{@html "<b>/* not a comment */</b>"}',
      ].join("\n");

      expect(shape("a.svelte", source)).toEqual([{ kind: "block", line: 1, text: "/* inline */" }]);
    });
  });

  describe("Astro", () => {
    test("finds comments in frontmatter, markup, script, style and expressions", () => {
      const source = [
        "---",
        "// frontmatter line",
        "const a = 1 /* frontmatter block */",
        "const re = /https?:\\/\\//",
        "---",
        "<!-- markup comment -->",
        "<script>",
        "  // script line",
        "</script>",
        "<style>",
        "  /* style block */",
        "</style>",
        "<p>Text with // and /* not comments */</p>",
        "{/* expression comment */}",
        "{items.map((item) => <span>{/* nested jsx */}</span>)}",
      ].join("\n");

      expect(shape("a.astro", source)).toEqual([
        { kind: "line", line: 2, text: "// frontmatter line" },
        { kind: "block", line: 3, text: "/* frontmatter block */" },
        { kind: "html", line: 6, text: "<!-- markup comment -->" },
        { kind: "line", line: 8, text: "// script line" },
        { kind: "block", line: 11, text: "/* style block */" },
        { kind: "block", line: 14, text: "/* expression comment */" },
        { kind: "block", line: 15, text: "/* nested jsx */" },
      ]);
    });

    test("allows whitespace before the frontmatter fence", () => {
      const source = ["", "---", "// fm", "---", "<p>x</p>"].join("\n");
      expect(shape("b.astro", source)).toEqual([{ kind: "line", line: 3, text: "// fm" }]);
    });

    test("scans markup when there is no frontmatter", () => {
      const source = ["<p>text</p>", "<!-- note -->", "<script>// js</script>"].join("\n");
      expect(shape("c.astro", source)).toEqual([
        { kind: "html", line: 2, text: "<!-- note -->" },
        { kind: "line", line: 3, text: "// js" },
      ]);
    });

    test("handles attributes on script and style tags", () => {
      const source = [
        '<script type="module">',
        "  // note",
        "</script>",
        '<script src="x.js"></script>',
        '<style lang="css">/* s */</style>',
      ].join("\n");

      expect(shape("d.astro", source)).toEqual([
        { kind: "line", line: 2, text: "// note" },
        { kind: "block", line: 5, text: "/* s */" },
      ]);
    });
  });
});

describe("blankComments", () => {
  test("replaces comments with spaces and keeps code, strings and lines intact", () => {
    const source = ["const a = 1 // note", 'const b = "// keep" /* block', "   note */", "const c = 2"].join("\n");
    const blank = blankComments("a.ts", source);
    const lines = blank.split("\n");

    expect(blank).toHaveLength(source.length);
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe(`const a = 1${" ".repeat(8)}`);
    expect(lines[1]).toBe(`const b = "// keep"${" ".repeat(9)}`);
    expect(lines[3]).toBe("const c = 2");
    expect(blank).not.toContain("block");
    expect(blank).not.toContain("note");
  });

  test("blanks astro frontmatter, html comments and expression comments", () => {
    const source = [
      "---",
      "// frontmatter note",
      "const a = 1",
      "---",
      "<!-- markup",
      "     note -->",
      "<p>keep // text</p>",
      "{/* expression note */}",
    ].join("\n");
    const blank = blankComments("a.astro", source);
    const lines = blank.split("\n");

    expect(blank).toHaveLength(source.length);
    expect(lines).toHaveLength(8);
    expect(lines[2]).toBe("const a = 1");
    expect(lines[6]).toBe("<p>keep // text</p>");
    expect(lines[7]).toBe(`{${" ".repeat("/* expression note */".length)}}`);
    expect(blank).not.toContain("frontmatter note");
    expect(blank).not.toContain("markup");
    expect(blank).not.toContain("expression note");
  });
});

describe("normalizeComment", () => {
  test("strips every comment syntax", () => {
    expect([
      normalizeComment("// why: x"),
      normalizeComment("/**\n * @deprecated use `a`\n */"),
      normalizeComment("<!-- note -->"),
      normalizeComment("/*\n * note\n */"),
      normalizeComment("#! /usr/bin/env bun"),
    ]).toEqual(["why: x", "@deprecated use `a`", "note", "note", ""]);
  });
});

describe("unseenSince", () => {
  test("tracks duplicate comments by normalized text", () => {
    const unseen = unseenSince("a.ts", ["// repeat", "// repeat"].join("\n"));

    expect(unseen("repeat")).toBe(false);
    expect(unseen("repeat")).toBe(false);
    expect(unseen("repeat")).toBe(true);
    expect(unseen("new")).toBe(true);
  });

  test("matches across comment syntaxes", () => {
    expect(unseenSince("a.ts", "/* why: invariant */")("why: invariant")).toBe(false);
  });

  test("treats every comment as unseen without a previous revision", () => {
    expect(unseenSince("a.ts", undefined)("anything")).toBe(true);
  });
});

describe("comments rule", () => {
  test("allows why: invariants and migration JSDoc", () => {
    const source = [
      "// why: the license lives in the site config",
      "export const a = 1",
      "/** @deprecated */",
      "export const legacy = a",
      "/**",
      " * @deprecated use `a` instead",
      " */",
      "export const b = a",
    ].join("\n");

    expect(comments("a.ts", source, { bin: false })).toEqual([]);
  });

  test("allows block why: invariants in css and astro", () => {
    const css = ["/* why: the fallback keeps old browsers readable */", ".a { color: red; }"].join("\n");
    const astro = [
      "<style>",
      "  /* why: the fallback keeps old browsers readable */",
      "</style>",
      "{/* why: the slot lives here */}",
      "<p>x</p>",
    ].join("\n");

    expect(comments("a.css", css, { bin: false })).toEqual([]);
    expect(comments("a.astro", astro, { bin: false })).toEqual([]);
  });

  test("allows the exact @vite-ignore pragma and flags suffixed forms", () => {
    const source = [
      "const a = import(/* @vite-ignore */ url)",
      "const b = import(/* @vite-ignore because reasons */ url)",
      "// @vite-ignore",
    ].join("\n");

    expect(comments("a.ts", source, { bin: false }).map((finding) => finding.line)).toEqual([2, 3]);
  });

  test("allows triple-slash reference directives", () => {
    const source = ['/// <reference types="bun" />', '/// <reference path="./env.d.ts" />', "// plain note"].join("\n");

    expect(comments("a.ts", source, { bin: false }).map((finding) => finding.line)).toEqual([3]);
  });

  test("allows @type jsdoc in plain js files only", () => {
    const source = ["/** @type {import('./x.js').X} */", "const x = 1"].join("\n");

    expect(comments("a.js", source, { bin: false })).toEqual([]);
    expect(comments("a.mjs", source, { bin: false })).toEqual([]);
    expect(comments("a.cjs", source, { bin: false })).toEqual([]);
    expect(comments("a.ts", source, { bin: false }).map((finding) => finding.line)).toEqual([1]);
    expect(comments("a.tsx", source, { bin: false }).map((finding) => finding.line)).toEqual([1]);
  });

  test("flags ordinary comments and malformed invariants", () => {
    const source = [
      "// plain note",
      "//why:no space after the colon",
      "/* why: block invariant */",
      "// why:",
      "/** @deprecated */",
      "const notExported = 1",
      "/** not jsdoc @deprecated */",
      "export const c = 1",
      "/** @deprecated use d */ const d = 1",
    ].join("\n");

    expect(comments("a.ts", source, { bin: false }).map((finding) => `${finding.line}:${finding.snippet}`)).toEqual([
      "1:plain note",
      "2:why:no space after the colon",
      "3:why: block invariant",
      "4:why:",
      "5:@deprecated",
      "7:not jsdoc @deprecated",
      "9:@deprecated use d",
    ]);
  });

  test("allows deprecated jsdoc only immediately before an export", () => {
    const source = [
      "/** @deprecated use `next` */",
      "const notExport = 1",
      "",
      "/** @deprecated use `next` */",
      "",
      "  export const migrated = 1",
      "/* @deprecated plain block */",
      "export const plain = 1",
      "// @deprecated line",
      "export const line = 1",
    ].join("\n");

    expect(comments("a.ts", source, { bin: false }).map((finding) => finding.line)).toEqual([1, 7, 9]);
  });

  test("allows a shebang only for bin entrypoints", () => {
    const source = "#!/usr/bin/env bun\n// why: needs the bin context";

    expect(comments("bin.ts", source, { bin: true })).toEqual([]);
    expect(comments("bin.ts", source, { bin: false }).map((finding) => `${finding.line}:${finding.snippet}`)).toEqual([
      "1:",
    ]);
  });

  test("covers astro frontmatter, markup, script, style and expressions", () => {
    const source = [
      "---",
      "// why: frontmatter invariant",
      "const a = 1 // plain",
      "---",
      "<!-- markup note -->",
      "<script>",
      "  // script note",
      "  // why: script invariant",
      "</script>",
      "<style>",
      "  /* style note */",
      "</style>",
      "{/* expression note */}",
    ].join("\n");

    expect(comments("a.astro", source, { bin: false }).map((finding) => `${finding.line}:${finding.snippet}`)).toEqual([
      "3:plain",
      "5:markup note",
      "7:script note",
      "11:style note",
      "13:expression note",
    ]);
  });

  test("covers svelte script, markup, style and expressions", () => {
    const source = [
      '<script lang="ts">',
      "  // why: setup invariant",
      "  const a = 1 // plain script",
      "</script>",
      "<!-- markup note -->",
      "<style>",
      "  /* style note */",
      "</style>",
      "{/* expression note */}",
    ].join("\n");

    expect(comments("a.svelte", source, { bin: false }).map((finding) => finding.line)).toEqual([3, 5, 7, 9]);
  });

  test("covers css and html", () => {
    expect(
      comments("a.css", ["/* theme note */", ".a { color: red; }"].join("\n"), { bin: false }).map(
        (finding) => finding.line,
      ),
    ).toEqual([1]);

    const page = ["<!-- markup -->", "<script>// js</script>", "<style>/* css */</style>"].join("\n");
    expect(comments("a.html", page, { bin: false }).map((finding) => finding.line)).toEqual([1, 2, 3]);
  });

  test("reports only comments that are new since the previous revision", () => {
    const previous = ["// repeated", "// repeated", "// old note", "const a = 1"].join("\n");
    const source = ["// repeated", "// repeated", "// old note", "// new note", "const a = 1"].join("\n");

    expect(
      comments("a.ts", source, { previous, bin: false }).map((finding) => `${finding.line}:${finding.snippet}`),
    ).toEqual(["4:new note"]);
  });

  test("clips long snippets", () => {
    const found = comments("a.ts", `// ${"x".repeat(80)}`, { bin: false });

    expect(found).toHaveLength(1);
    expect(found[0]?.snippet).toBe(`${"x".repeat(59)}…`);
  });
});
