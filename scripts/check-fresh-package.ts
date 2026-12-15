import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { assertInstalled, freshSite, packageManifest, root, walk } from "./fresh-site-lib.ts";

const keep = process.argv.includes("--keep");
const fresh = freshSite({ prefix: "brand-fresh-package-", name: "brand-fresh-package", keep });

fresh.write(
  "astro.config.mjs",
  `import { defineConfig } from "astro/config"
import brand from "@hmziqrs/brand-astro/integration"

export default defineConfig({
  site: "https://blog.hmziq.rs",
  integrations: [brand({ site: "./src/site.ts", check: "error" })],
})
`,
);
fresh.write(
  "src/site.ts",
  `import { defineSite } from "@hmziqrs/brand-core/site"
import { hmziq } from "@hmziqrs/brand-core/presets/hmziq"

export default defineSite({ preset: hmziq, id: "blog", url: "https://blog.hmziq.rs" })
`,
);
fresh.write(
  "brand.config.ts",
  `export default { scopes: [{ name: "web", paths: ["src"], html: "dist", rules: ["above-h1"] }] }
`,
);
fresh.write(
  "src/pages/index.astro",
  `---
import Mark from "#brand/components/mark.astro"
import "../styles/global.css"
---
<html lang="en" class="dark">
  <head><meta charset="utf-8" /><title>Mark</title></head>
  <body><main><h1>Mark</h1><Mark symbol="Bl" material={null} /></main></body>
</html>
`,
);

fresh.write(
  "smoke.ts",
  `import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { settings } from "@hmziqrs/brand-core/social/settings"
import { signedCard } from "@hmziqrs/brand-core/social/signed"
import { checkSource } from "@hmziqrs/brand-check"

const fonts = settings.fonts.map((name) => fileURLToPath(import.meta.resolve(\`@hmziqrs/brand-core/assets/fonts/\${name}\`)))
const missing = fonts.filter((path) => !existsSync(path))
if (missing.length || typeof signedCard !== "function" || typeof checkSource !== "function") {
  console.error("missing:", missing)
  process.exit(1)
}
`,
);
fresh.run("bun", ["smoke.ts"]);
fresh.run("bun", ["node_modules/.bin/hmziq-brand", "check", "src", "--rules", "colors,motion", "--no-html"]);
fresh.run("bun", ["run", "build"]);

const dist = join(fresh.app, "dist");
const files = [...walk(dist)].map((file) => relative(dist, file));
const textures = files.filter(
  (file) => /(^|\/)_(brand|hmziq)\/textures\//.test(file) || /shader-textures\//.test(file),
);
const css = files.filter((file) => file.endsWith(".css"));
const cssBytes = css.reduce((sum, file) => sum + statSync(join(dist, file)).size, 0);

console.log(
  `CSS: ${css.length} file${css.length === 1 ? "" : "s"}, ${cssBytes} bytes (${(cssBytes / 1024).toFixed(1)} KiB)`,
);
if (textures.length) {
  console.error(`A Mark-only page shipped ${textures.length} texture${textures.length === 1 ? "" : "s"}:`);
  for (const file of textures.slice(0, 20)) console.error(`  ${file}`);
  fresh.fail();
}
console.log("Fresh package site builds with zero textures and a TypeScript brand config.");

rmSync(join(fresh.app, "brand.config.ts"));
fresh.write(
  "brand.config.mjs",
  `export default { scopes: [{ name: "web", paths: ["src"], html: "dist", rules: ["above-h1"] }] }
`,
);
fresh.run("node", ["node_modules/astro/bin/astro.mjs", "build"]);
console.log("Fresh package site builds under Node with an mjs brand config.");

fresh.write(
  "integration-check.mjs",
  `const integration = await import("@hmziqrs/brand-astro/integration")
if (typeof integration.default !== "function") throw new Error("the packed integration has no default export")
console.log("The packed @hmziqrs/brand-astro/integration loads in Node.")
`,
);
fresh.run("node", ["integration-check.mjs"]);

const fixture = (name: string): string => {
  const dir = join(fresh.temp, name);
  mkdirSync(dir, { recursive: true });
  return dir;
};
const writeTo = (dir: string, path: string, text: string): void => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
};
const expect = (
  label: string,
  result: { status: number | null; stdout: string; stderr: string },
  status: number,
  output: RegExp,
): void => {
  if (result.status !== status || !output.test(`${result.stdout}${result.stderr}`)) {
    console.error(
      `${label}: expected exit ${status} and ${output}, got exit ${result.status}.\n${result.stdout}${result.stderr}`,
    );
    fresh.fail();
  }
  console.log(`${label}.`);
};

const checkDir = fixture("check-fixture");
const rootManifest = packageManifest(root);
writeTo(
  checkDir,
  "package.json",
  JSON.stringify(
    {
      name: "brand-fresh-check",
      private: true,
      type: "module",
      dependencies: { "@hmziqrs/brand-check": fresh.tarballs["@hmziqrs/brand-check"] },
      devDependencies: { oxlint: rootManifest.devDependencies?.oxlint ?? "^1.85.0" },
    },
    null,
    2,
  ),
);
writeTo(checkDir, "src/bad.ts", `export const accent = "text-red-500"\n`);
writeTo(checkDir, "src/clean.ts", `export const accent = "text-foreground"\n`);
fresh.run("bun", ["install"], checkDir);
assertInstalled(checkDir, ["@hmziqrs/brand-check"], (message) => fresh.fail(message));

const bin = join(checkDir, "node_modules/@hmziqrs/brand-check/dist/bin/hmziq-brand.js");
for (const runtime of ["node", "bun"]) {
  expect(
    `${runtime} hmziq-brand check exits 1 on one violation`,
    fresh.exec(runtime, [bin, "check", "src/bad.ts"], checkDir),
    1,
    /colors/,
  );
  expect(
    `${runtime} hmziq-brand check exits 0 on clean source`,
    fresh.exec(runtime, [bin, "check", "src/clean.ts"], checkDir),
    0,
    /Brand check passed/,
  );
  expect(
    `${runtime} hmziq-brand contrast names the missing optional core`,
    fresh.exec(runtime, [bin, "contrast"], checkDir),
    2,
    /needs @hmziqrs\/brand-core/,
  );
}

writeTo(checkDir, "src/lint-bad.ts", "export const value: any = 1\n");
writeTo(checkDir, "src/lint-clean.ts", "export function add(a: number): number {\n  return a + 1\n}\n");
writeTo(checkDir, "src/comment-bad.ts", "// plain comment\nexport const value = 1\n");
for (const runtime of ["node", "bun"]) {
  expect(
    `${runtime} hmziq-brand init --non-ui succeeds`,
    fresh.exec(runtime, [bin, "init", "--non-ui"], checkDir),
    0,
    /created brand.config.ts|skipped brand.config.ts/,
  );
  for (const path of ["brand.config.ts", "oxlint.config.ts", ".oxfmtrc.json"]) {
    if (!existsSync(join(checkDir, path))) fresh.fail(`hmziq-brand init did not write ${path}`);
  }
  expect(
    `${runtime} hmziq-brand lint exits 1 on the shared preset`,
    fresh.exec(runtime, [bin, "lint", "src/lint-bad.ts"], checkDir),
    1,
    /no-explicit-any/,
  );
  expect(
    `${runtime} hmziq-brand lint exits 0 on clean source`,
    fresh.exec(runtime, [bin, "lint", "src/lint-clean.ts"], checkDir),
    0,
    /(^$|0 warnings and 0 errors)/,
  );
  expect(
    `${runtime} hmziq-brand check exits 1 on a new comment`,
    fresh.exec(runtime, [bin, "check", "src/comment-bad.ts"], checkDir),
    1,
    /comments/,
  );
  expect(
    `${runtime} hmziq-brand check exits 0 on clean source after init`,
    fresh.exec(runtime, [bin, "check", "src/clean.ts"], checkDir),
    0,
    /Brand check passed/,
  );
}

const svelteDir = fixture("svelte-fixture");
const svelteKit = packageManifest(join(root, "packages/brand-svelte"));
writeTo(
  svelteDir,
  "package.json",
  JSON.stringify(
    {
      name: "brand-fresh-svelte",
      private: true,
      type: "module",
      dependencies: {
        "@hmziqrs/brand-core": fresh.tarballs["@hmziqrs/brand-core"],
        "@hmziqrs/brand-svelte": fresh.tarballs["@hmziqrs/brand-svelte"],
      },
      devDependencies: {
        svelte: svelteKit.devDependencies?.svelte ?? "^5.0.0",
        tailwindcss: svelteKit.devDependencies?.tailwindcss ?? "^4.1.0",
      },
      overrides: { "@hmziqrs/brand-core": fresh.tarballs["@hmziqrs/brand-core"] },
    },
    null,
    2,
  ),
);
writeTo(
  svelteDir,
  "resolve.mjs",
  `import { readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const path = (url) => (url.startsWith("file:") ? fileURLToPath(url) : url)
const kit = path(import.meta.resolve("@hmziqrs/brand-svelte"))
const css = path(import.meta.resolve("@hmziqrs/brand-svelte/styles/kit.css"))
if (!kit.endsWith("/dist/index.js")) throw new Error("resolved " + kit + ", not the packed dist/index.js")
if (!readFileSync(kit, "utf8").includes("export")) throw new Error("the packed kit entry exports nothing")
if (statSync(css).size === 0 || !readFileSync(css, "utf8").includes("tailwindcss")) throw new Error("the packed kit stylesheet is empty")

const packageRoot = dirname(dirname(kit))
const files = []
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) walk(file)
    else if (/\\.(?:js|svelte|css)$/.test(file)) files.push(file)
  }
}
walk(join(packageRoot, "dist"))
const manifest = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"))
const optionalPeers = new Set(Object.entries(manifest.peerDependenciesMeta ?? {}).filter(([, meta]) => meta.optional).map(([name]) => name))
const packageName = (specifier) => specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/")

const missing = []
const seen = new Set()
const resolveFrom = (file, raw) => {
  const specifier = raw.replace(/[?#].*$/, "")
  if (!specifier || /^[./]/.test(specifier) || /^(?:#|\\$|node:|data:|virtual:|https?:)/.test(specifier)) return
  const key = file + "\\0" + specifier
  if (seen.has(key)) return
  seen.add(key)
  try {
    import.meta.resolve(specifier, pathToFileURL(file).href)
  } catch (error) {
    if (optionalPeers.has(packageName(specifier)) && manifest.peerDependencies?.[packageName(specifier)]) return
    missing.push(relative(packageRoot, file) + ": " + specifier + " (" + (error.code ?? error.message) + ")")
  }
}

for (const file of files) {
  const text = readFileSync(file, "utf8")
  for (const match of text.matchAll(/\\b(import|export)\\s+(type\\s+)?(?:[^"'\`;]*?\\s+from\\s+)?["']([^"']+)["']/g)) if (!match[2]) resolveFrom(file, match[3])
  for (const match of text.matchAll(/\\bimport\\s*\\(\\s*["']([^"']+)["']/g)) resolveFrom(file, match[1])
  if (file.endsWith(".css")) for (const match of text.matchAll(/@import\\s+(?:url\\(\\s*)?["']([^"']+)["']/g)) resolveFrom(file, match[1])
}

if (missing.length) {
  console.error("Bare imports that do not resolve from the packed kit:")
  for (const line of missing) console.error("  " + line)
  process.exit(1)
}
console.log("Resolved " + seen.size + " bare imports across " + files.length + " shipped files, plus the kit entry and stylesheet.")
`,
);
fresh.run("bun", ["install"], svelteDir);
assertInstalled(svelteDir, ["@hmziqrs/brand-svelte", "@hmziqrs/brand-core"], (message) => fresh.fail(message));
for (const runtime of ["node", "bun"]) {
  const resolved = fresh.run(runtime, ["--conditions=svelte", "--conditions=style", "resolve.mjs"], svelteDir).trim();
  console.log(`${runtime}: ${resolved}`);
}

fresh.done();
