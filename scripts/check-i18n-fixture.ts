import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { BRAND_PACKS } from "../packages/brand-core/src/i18n/packs.ts";
import { exec, packPackages, packageManifest, readPackedTarballs, root } from "./fresh-site-lib.ts";

const keep = process.argv.includes("--keep");
const temp = mkdtempSync(join(tmpdir(), "brand-i18n-fixture-"));
const app = join(temp, "app");
const fail = (message: string): never => {
  console.error(message);
  console.error(keep ? `Fixture kept at ${temp}` : "Rerun with --keep to look at the fixture.");
  if (!keep) rmSync(temp, { recursive: true, force: true });
  process.exit(1);
};
const run = (command: string, args: string[], cwd: string = app): string => {
  const result = exec(command, args, cwd);
  if (result.status !== 0) fail(`${command} ${args.join(" ")} failed in ${cwd}:\n${result.stdout}${result.stderr}`);
  return result.stdout;
};
const write = (path: string, text: string): void => {
  mkdirSync(dirname(join(app, path)), { recursive: true });
  writeFileSync(join(app, path), text);
};

const packed = process.env.BRAND_TARBALLS;
const tarballs = packed ? readPackedTarballs(packed) : packPackages(join(temp, "tarballs"), run, fail);
const repo = packageManifest(root);
const svelteApp = JSON.parse(readFileSync(join(root, "boilerplates/svelte-app/package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
const pin = (name: string): string =>
  repo.devDependencies?.[name] ?? svelteApp.devDependencies?.[name] ?? svelteApp.dependencies?.[name] ?? "latest";
const schema = '"$schema": "https://inlang.com/schema/inlang-message-format"';

write(
  "package.json",
  JSON.stringify(
    {
      name: "brand-i18n-fixture",
      private: true,
      type: "module",
      scripts: { build: "vite build" },
      dependencies: {
        "@hmziqrs/brand-core": tarballs["@hmziqrs/brand-core"],
        "@hmziqrs/brand-svelte": tarballs["@hmziqrs/brand-svelte"],
        "@inlang/paraglide-js": pin("@inlang/paraglide-js"),
        "@inlang/plugin-message-format": pin("@inlang/plugin-message-format"),
      },
      devDependencies: {
        "@sveltejs/kit": pin("@sveltejs/kit"),
        "@sveltejs/vite-plugin-svelte": pin("@sveltejs/vite-plugin-svelte"),
        "@sveltejs/adapter-static": "^4.0.1",
        svelte: pin("svelte"),
        vite: pin("vite"),
        tailwindcss: pin("tailwindcss"),
        "@tailwindcss/vite": pin("@tailwindcss/vite"),
      },
      overrides: { "@hmziqrs/brand-core": tarballs["@hmziqrs/brand-core"] },
    },
    null,
    2,
  ),
);
write(
  "project.inlang/settings.json",
  JSON.stringify(
    {
      $schema: "https://inlang.com/schema/project-settings",
      baseLocale: "en",
      locales: ["en", "ar"],
      modules: ["./node_modules/@inlang/plugin-message-format/dist/index.js"],
      "plugin.inlang.messageFormat": {
        pathPattern: [
          ...BRAND_PACKS.map((pack) => `./node_modules/@hmziqrs/brand-core/messages/${pack}/{locale}.json`),
          "./messages/brand/{locale}.json",
          "./messages/{locale}.json",
        ],
      },
    },
    null,
    2,
  ),
);
write("messages/en.json", `{ ${schema}, "fixture_hello": "Hello" }\n`);
write("messages/ar.json", `{ ${schema}, "fixture_hello": "مرحبا" }\n`);
write("messages/brand/en.json", `{ ${schema} }\n`);
write("messages/brand/ar.json", `{ ${schema}, "brandkit_common_copy": "انسخ الآن" }\n`);
write(
  "vite.config.ts",
  `import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { brandI18n, brandLucide, brandTextures } from "@hmziqrs/brand-core/vite";
import { defineConfig } from "vite";

export default defineConfig({
  ssr: { noExternal: ["@hmziqrs/brand-core"] },
  plugins: [
    tailwindcss(),
    brandI18n(),
    brandLucide({ packages: ["@lucide/svelte"] }),
    brandTextures(),
    sveltekit({ adapter: adapter(), prerender: { entries: ["/", "/ar/"] } }),
  ],
});
`,
);
write(
  "tsconfig.json",
  JSON.stringify(
    {
      extends: "$app/tsconfig",
      compilerOptions: { strict: true, paths: { "$paraglide/*": ["./src/lib/paraglide/*"] } },
    },
    null,
    2,
  ),
);
write(
  "src/app.html",
  `<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head><meta charset="utf-8" />%sveltekit.head%</head>
  <body>%sveltekit.body%</body>
</html>
`,
);
write(
  "src/app.css",
  '@import "tailwindcss";\n@import "@hmziqrs/brand-svelte/styles/kit.css";\n@import "./brand-sources.css";\n',
);
write(
  "src/hooks.ts",
  `import { deLocalizeUrl } from "$paraglide/runtime.js";
import type { Reroute } from "@sveltejs/kit";

export const reroute: Reroute = (request) => deLocalizeUrl(request.url).pathname;
`,
);
write(
  "src/hooks.server.ts",
  `import { paraglideMiddleware } from "$paraglide/server.js";
import { textDirection } from "@hmziqrs/brand-core/i18n/locale";
import type { Handle } from "@sveltejs/kit";

export const handle: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ request, locale }) => {
    event.request = request;
    return resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%lang%", locale).replace("%dir%", textDirection(locale)),
    });
  });
`,
);
write("src/routes/+layout.ts", 'export const prerender = true;\nexport const trailingSlash = "always";\n');
write(
  "src/routes/+layout.svelte",
  '<script lang="ts">\n  import "../app.css";\n  let { children } = $props();\n</script>\n\n{@render children()}\n',
);
write(
  "src/routes/+page.svelte",
  `<script lang="ts">
  import { Banner, CopyButton } from "@hmziqrs/brand-svelte";
  import { fixture_hello } from "$paraglide/messages/fixture_hello.js";
</script>

<p id="hello">{fixture_hello()}</p>
<CopyButton text="abc" />
<Banner title="Fixture" dismissible />
`,
);

console.log(`i18n fixture at ${app}`);
run("bun", ["install"]);
run("bun", ["run", "build"]);

const expectations: [string, Record<string, string>][] = [
  [
    "build/index.html",
    { lang: 'lang="en"', dir: 'dir="ltr"', hello: ">Hello<", copy: 'aria-label="Copy"', close: 'aria-label="Close"' },
  ],
  [
    "build/ar/index.html",
    {
      lang: 'lang="ar"',
      dir: 'dir="rtl"',
      hello: ">مرحبا<",
      copy: 'aria-label="انسخ الآن"',
      close: 'aria-label="إغلاق"',
    },
  ],
];
const missing: string[] = [];
for (const [page, wants] of expectations) {
  const html = readFileSync(join(app, page), "utf8");
  for (const [what, needle] of Object.entries(wants))
    if (!html.includes(needle)) missing.push(`${page}: no ${what} (${needle})`);
}
const sources = readFileSync(join(app, "src/brand-sources.css"), "utf8");
if (!/@source "[^"]*@hmziqrs\/brand-svelte\/dist\/components\/copy-button\.svelte";/.test(sources))
  missing.push("src/brand-sources.css: brandSources() did not list copy-button.svelte from the packed kit");
if (missing.length) fail(`The i18n fixture rendered the wrong text:\n${missing.join("\n")}`);
console.log("i18n fixture builds and prerenders en and ar: brand messages, project override and lang/dir all render.");
if (!keep) rmSync(temp, { recursive: true, force: true });
