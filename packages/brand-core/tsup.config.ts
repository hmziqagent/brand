import { readFileSync } from "node:fs";
import { defineConfig } from "tsup";

// why: the export map points at dist/, so plain Node must load it; Node refuses to strip types under node_modules.
const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const social = ["banners", "og", "parts", "settings", "signed", "thumbnail"];
const entry: Record<string, string> = Object.fromEntries(
  Object.values(pkg.exports as Record<string, string | { default: string }>)
    .map((target) => (typeof target === "string" ? target : target.default))
    .filter((target) => target.startsWith("./dist/"))
    .map((target) => target.replace(/^\.\/dist\//, "").replace(/\.js$/, ""))
    .filter((name) => !name.includes("*"))
    .map((name) => [name, `src/${name}.ts`]),
);
for (const name of social) entry[`social/${name}`] = `.social/${name}.ts`;

export default defineConfig({
  entry,
  format: "esm",
  dts: true,
  splitting: true,
  clean: true,
  sourcemap: true,
  external: [
    "shiki",
    "simple-icons",
    "unist-util-visit",
    "three",
    "uqr",
    "buffer",
    "@solana/web3.js",
    "@solana/spl-token",
    "@inlang/paraglide-js",
  ],
  outDir: "dist",
});
