import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collect, sourceExtensions } from "../src/files.ts";

let dir = "";

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "brand-files-"));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const write = (root: string, path: string, text: string) => {
  const file = join(root, path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
  return file;
};

const git = (root: string, ...args: string[]) => {
  const out = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  if (out.status !== 0) throw new Error(out.stderr);
};

const accept = (file: string) => sourceExtensions.test(file);
const ignoredDirs = ["node_modules", "dist", "build", "coverage", ".astro", ".wrangler", ".svelte-kit", "vendor"];

describe("collect", () => {
  test("skips a generated folder whose own .gitignore ignores everything", async () => {
    const root = join(dir, "self-ignored");
    write(root, "src/app.ts", "export const a = 1;\n");
    write(root, "src/paraglide/.gitignore", "# generated\n*\n");
    write(root, "src/paraglide/runtime.js", "export const b = 2;\n");
    write(root, "src/kept/.gitignore", "*.log\n");
    write(root, "src/kept/view.ts", "export const c = 3;\n");
    const found = (await collect([root], (file) => /\.(?:ts|js)$/.test(file), root)).map((file) =>
      file.slice(root.length + 1),
    );
    expect(found.toSorted((a, b) => a.localeCompare(b, "en"))).toEqual(["src/app.ts", "src/kept/view.ts"]);
  });

  test("uses git to skip ignored files and keeps untracked sources", async () => {
    const root = join(dir, "git");
    mkdirSync(root, { recursive: true });
    git(root, "init", "-q");
    write(root, ".gitignore", "generated/\n");
    write(root, "src/keep.css", ".a { color: red; }");
    write(root, "src/untracked.css", ".b { color: red; }");
    write(root, "src/generated/secret.css", ".c { color: red; }");
    git(root, "add", ".gitignore", "src/keep.css");

    const found = await collect([join(root, "src")], accept, root);

    expect(found.sort()).toEqual([join(root, "src/keep.css"), join(root, "src/untracked.css")].sort());
  });

  test("skips default-ignored directories and declaration files", async () => {
    const root = join(dir, "defaults");
    mkdirSync(root, { recursive: true });
    git(root, "init", "-q");
    write(root, "src/keep.css", ".a { color: red; }");
    for (const name of ignoredDirs) write(root, `src/${name}/skip.css`, ".b { color: red; }");
    write(root, "src/types.d.ts", "export type A = string\n");
    git(root, "add", "-f", "src");

    const found = await collect([join(root, "src")], accept, root);

    expect(found).toEqual([join(root, "src/keep.css")]);
  });

  test("honors explicit file roots even when default ignored", async () => {
    const root = join(dir, "explicit");
    mkdirSync(root, { recursive: true });
    git(root, "init", "-q");
    const css = write(root, "dist/page.css", ".a { color: red; }");
    const types = write(root, "src/types.d.ts", "export type A = string\n");

    expect(await collect([css, types], accept, root)).toEqual([css, types]);
  });

  test("walks outside git and still applies the default ignores", async () => {
    const root = join(dir, "plain");
    mkdirSync(root, { recursive: true });
    write(root, "src/keep.css", ".a { color: red; }");
    for (const name of ignoredDirs) write(root, `src/${name}/skip.css`, ".b { color: red; }");
    write(root, "src/types.d.ts", "export type A = string\n");

    const found = await collect([join(root, "src")], accept, root);

    expect(found).toEqual([join(root, "src/keep.css")]);
  });

  test("walks a gitignored root so explicit build output is still scanned", async () => {
    const root = join(dir, "ignored-root");
    mkdirSync(root, { recursive: true });
    git(root, "init", "-q");
    write(root, ".gitignore", "dist/\n");
    const page = write(root, "dist/index.html", "<h1>Title</h1>");
    write(root, "src/keep.css", ".a { color: red; }");

    expect(await collect([join(root, "dist")], (file) => file.endsWith(".html"), root)).toEqual([page]);
  });

  test("skips dot directories on the git and walk paths alike", async () => {
    const root = join(dir, "dots");
    mkdirSync(root, { recursive: true });
    git(root, "init", "-q");
    const visible = write(root, "src/keep.ts", "export const a = 1");
    write(root, ".storybook/hidden.ts", "export const a = 1");
    git(root, "add", "-f", "src/keep.ts", ".storybook/hidden.ts");
    const outside = join(dir, "dots-plain");
    write(outside, "src/keep.ts", "export const a = 1");
    write(outside, ".storybook/hidden.ts", "export const a = 1");

    expect(await collect([root], accept, root)).toEqual([visible]);
    expect(await collect([outside], accept, outside)).toEqual([join(outside, "src/keep.ts")]);
  });

  test("still rejects missing roots", () =>
    expect(collect([join(dir, "missing")], accept, dir)).rejects.toMatchObject({ code: "ENOENT" }));
});
