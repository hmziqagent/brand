import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSource } from "../index.ts";

let dir = "";
const write = (path: string, text: string) => {
  const file = join(dir, path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
  return file;
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "brand-check-kit-"));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("kit-shadow", () => {
  test("flags a consumer copy of a kit primitive folder file", async () => {
    write("kit/ui/button/button.svelte", "<button></button>");
    write("kit/ui/button/index.ts", "export {};");
    const copy = write("app/src/ui/button/button.svelte", "<button></button>");
    write("app/src/routes/page.svelte", "<p>x</p>");
    const found = await checkSource([join(dir, "app/src")], { rules: ["kit-shadow"], kit: [join(dir, "kit/ui")] });
    expect(found.map((f) => [f.rule, f.file])).toEqual([["kit-shadow", copy]]);
  });

  test("matches the roster's svelteFile names", async () => {
    write(
      "kit/pieces.json",
      JSON.stringify({
        pieces: [
          { name: "Wordmark", svelteFile: "components/wordmark.svelte" },
          { name: "Later", svelteFile: "not yet" },
        ],
      }),
    );
    const copy = write("app/src/lib/components/wordmark.svelte", "<svg></svg>");
    write("app/src/lib/components/other.svelte", "<svg></svg>");
    const found = await checkSource([join(dir, "app/src/lib")], {
      rules: ["kit-shadow"],
      kit: [join(dir, "kit/pieces.json")],
    });
    expect(found.map((f) => f.file)).toEqual([copy]);
  });

  test("never flags the kit itself or runs without a kit", async () => {
    const found = await checkSource([join(dir, "kit/ui")], { rules: ["kit-shadow"], kit: [join(dir, "kit/ui")] });
    expect(found).toEqual([]);
    const none = await checkSource([join(dir, "app/src")], { rules: ["kit-shadow"] });
    expect(none).toEqual([]);
  });
});

describe("sources", () => {
  test("flags kit files reached through imports that the stylesheet does not source", async () => {
    write("lib/components/a.svelte", '<script>\n  import B from "./b.svelte";\n</script>\n<a></a>');
    write("lib/components/b.svelte", "<i></i>");
    const page = write(
      "site/src/page.svelte",
      '<script>\n  import A from "@hmziqrs/brand-svelte/components/a.svelte";\n</script>',
    );
    const sheet = write("site/src/app.css", '@source "../../lib/components/a.svelte";');
    const found = await checkSource([join(dir, "site/src")], {
      rules: ["sources"],
      kit: [`@hmziqrs/brand-svelte=${join(dir, "lib")}`],
      stylesheet: sheet,
    });
    expect(found.map((f) => [f.file, f.line, f.snippet])).toEqual([
      [page, 2, "@hmziqrs/brand-svelte/components/a.svelte"],
    ]);
  });

  test("a folder @source covers every kit file under it", async () => {
    write("lib2/components/a.svelte", '<script>\n  import B from "./b.svelte";\n</script>');
    write("lib2/components/b.svelte", "<i></i>");
    write("site2/src/page.svelte", '<script>\n  import A from "./components/a.svelte";\n</script>');
    write("site2/src/components/a.svelte", "");
    const sheet = write("site2/src/app.css", '@import "./brand.css";');
    write("site2/src/brand.css", '@source "../../lib2";');
    const found = await checkSource([join(dir, "site2/src")], {
      rules: ["sources"],
      kit: [`@hmziqrs/brand-svelte=${join(dir, "lib2")}`],
      stylesheet: sheet,
    });
    expect(found.filter((f) => f.file.endsWith("page.svelte"))).toEqual([]);
  });

  test("needs a stylesheet to judge coverage", async () => {
    const found = await checkSource([join(dir, "site/src")], {
      rules: ["sources"],
      kit: [`@hmziqrs/brand-svelte=${join(dir, "lib")}`],
    });
    expect(found).toEqual([]);
  });
});
