import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "./packages/brand-check/index.ts";

const root = fileURLToPath(new URL(".", import.meta.url));

const kit = [
  "packages/brand-core/src",
  "packages/brand-astro/src",
  "boilerplates/astro-app/src",
  "packages/brand-svelte/src/lib",
  "boilerplates/svelte-app/src",
  "apps/site/src",
];
const coreFiles: string[] = readdirSync(join(root, "packages/brand-core"));
const coreCss = coreFiles.filter((name) => name.endsWith(".css")).map((name) => `packages/brand-core/${name}`);
const assetNames: string[] = readdirSync(join(root, "assets"));
const assetSources = assetNames.map((name) => `assets/${name}/source`).filter((path) => existsSync(join(root, path)));

const astroSheet = "boilerplates/astro-app/src/styles/app.css";
const svelteSheets = [
  "packages/brand-svelte/src/lib/styles/kit.css",
  "packages/brand-core/theme.css",
  "packages/brand-core/system.css",
  "packages/brand-core/palette.css",
];

const defines = [
  "packages/brand-core",
  "packages/brand-astro/src",
  "packages/brand-svelte/src",
  "boilerplates/astro-app/src",
  "boilerplates/svelte-app/src",
  "apps/site/src",
];
const astroDefines = ["packages/brand-core", "packages/brand-astro/src", "boilerplates/astro-app/src"];
const siteDefines = [...astroDefines, "apps/site/src"];
const svelteDefines = ["packages/brand-core", "packages/brand-svelte/src", "boilerplates/svelte-app/src"];

const ditherName = "packages/brand-core/src/motion/dither-name.ts";
const materialTextCss = "packages/brand-core/material-text.css";
const drawings = [
  "packages/brand-core/src/logo.ts",
  ditherName,
  materialTextCss,
  "apps/site/src/components/slop-page.astro",
];

const coreDrawings = ["packages/brand-core/book.css"];
const fixtures = "scripts/examples/**";

const kitSources = ["packages/brand-svelte/src/lib", "packages/brand-astro/src"];
const kitDemo = [
  "packages/brand-svelte/src/lib/**/*.stories.svelte",
  "packages/brand-svelte/src/lib/**/stories-data*",
  "packages/brand-svelte/src/lib/templates/**",
  "packages/brand-svelte/src/lib/docs/**",
  "packages/brand-svelte/src/lib/tweakers/**",
  "packages/brand-svelte/src/lib/styles/typeset-*.svelte",
  "packages/brand-svelte/src/lib/ui/message-scroller/story-*.svelte",
  "packages/brand-svelte/src/lib/components/app-mock.svelte",
  "packages/brand-astro/src/components/app-mock.astro",
  "packages/brand-svelte/src/lib/components/donate/donate-demo-wallet.svelte",
];
const i18nRules = ["literal-text", "rtl", "intl", "messages", "locale-links"] as const;

const starters = ["boilerplates/svelte-app/src", "boilerplates/astro-app/src"];
const starterGallery = [
  "boilerplates/svelte-app/src/routes/kit/**",
  "boilerplates/svelte-app/src/routes/live/**",
  "boilerplates/astro-app/src/pages/kit/**",
  "boilerplates/astro-app/src/pages/live/**",
  "boilerplates/astro-app/src/components/kit/**",
  "boilerplates/astro-app/src/components/step-demo.astro",
  "boilerplates/svelte-app/src/lib/step-demo.svelte",
  "boilerplates/svelte-app/src/lib/demo-state-switch.svelte",
  "boilerplates/svelte-app/src/lib/paraglide/**",
  "boilerplates/astro-app/src/paraglide/**",
];
const starterExempt = Object.fromEntries(
  ["messages", "locale-links", "intl", "rtl", "literal-text"].map((rule) => [rule, starterGallery]),
);

export const neutral = ["packages/brand-svelte/src/lib/tweakers/legacy-keys.ts"];

export default defineConfig({
  scopes: [
    {
      name: "colors",
      paths: [
        ...kit,
        ...coreCss.filter(
          (path) =>
            ![
              "packages/brand-core/theme.css",
              "packages/brand-core/system.css",
              "packages/brand-core/palette.css",
            ].includes(path),
        ),
      ],
      rules: ["colors"],
      exempt: {
        colors: [
          "packages/brand-svelte/src/lib/styles/kit.css",
          ...drawings.filter((path) => path !== materialTextCss),
          ...coreDrawings,
        ],
      },
    },
    {
      name: "motion",
      paths: ["packages/brand-core", ...kit.filter((path) => path !== "packages/brand-core/src")],
      rules: ["motion"],
    },
    {
      name: "labels",
      paths: [...kit, ...coreCss],
      rules: ["labels"],
    },
    {
      name: "scale",
      paths: [...kit, ...coreCss],
      rules: ["scale", "scale-names", "radius-nesting"],
      exempt: {
        scale: drawings.filter((path) => path !== ditherName),
      },
    },
    {
      name: "classes-astro-kit",
      paths: ["packages/brand-astro/src"],
      stylesheet: astroSheet,
      defines: astroDefines,
      rules: ["classes"],
    },
    {
      name: "classes-astro-app",
      paths: ["boilerplates/astro-app/src"],
      stylesheet: astroSheet,
      defines: astroDefines,
      rules: ["classes"],
    },
    {
      name: "classes-site",
      paths: ["apps/site/src"],
      stylesheet: "apps/site/src/styles/app.css",
      defines: siteDefines,
      rules: ["classes"],
    },
    {
      name: "classes-svelte-kit",
      paths: ["packages/brand-svelte/src/lib"],
      stylesheet: svelteSheets,
      defines: svelteDefines,
      rules: ["classes"],
    },
    {
      name: "classes-svelte-app",
      paths: ["boilerplates/svelte-app/src"],
      stylesheet: svelteSheets,
      defines: svelteDefines,
      rules: ["classes"],
    },
    {
      name: "classes-core-astro",
      paths: ["packages/brand-core/src"],
      stylesheet: astroSheet,
      defines,
      rules: ["classes"],
    },
    {
      name: "classes-core-svelte",
      paths: ["packages/brand-core/src"],
      stylesheet: svelteSheets,
      defines,
      rules: ["classes"],
    },
    {
      name: "comments",
      paths: ["packages", "scripts", "boilerplates", "apps", ...assetSources],
      rules: ["suppressions"],
      enable: ["comments"],
      exempt: {
        comments: [fixtures],
        suppressions: [fixtures],
      },
    },
    {
      name: "i18n-kit",
      paths: kitSources,
      rules: [],
      enable: [...i18nRules],
      exempt: Object.fromEntries(i18nRules.map((rule) => [rule, kitDemo])),
    },
    {
      name: "i18n-core",
      paths: ["packages/brand-core/src"],
      rules: [],
      enable: ["intl", "locale-links", "rtl"],
    },
    {
      name: "i18n-starters",
      paths: starters,
      rules: [],
      enable: ["messages", "locale-links", "intl", "rtl"],
      exempt: starterExempt,
    },
    {
      name: "literal-text-starters",
      paths: starters,
      rules: [],
      enable: ["literal-text"],
      warn: ["literal-text"],
      exempt: starterExempt,
    },
    { name: "html-site", paths: [], html: "apps/site/dist", rules: ["above-h1", "labels"] },
    { name: "html-astro-app", paths: [], html: "boilerplates/astro-app/dist/client", rules: ["above-h1", "labels"] },
  ],
});
