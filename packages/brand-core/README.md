# @hmziqrs/brand-core

The hmziq brand, framework-free. Everything not tied to a framework: the
theme tokens (`theme.css`), color math, the logo recipe, ring art, the Shiki
code theme, the Markdown plugins, shared app logic, and the site config,
vocabulary, recipes, strings and runtimes both kits build on. Nothing in it
names a person or a site by default; the maker's own identity is the opt-in
`/presets/hmziq`.

The Svelte kit and the Astro kit are built on it. An Astro site on the kit never imports the theme by hand:
`@import "#brand/styles/index.css"` loads it.
A site without a kit imports the theme straight from here:

```css
@import "@hmziqrs/brand-core/theme.css";
@source "../node_modules/@hmziqrs/brand-core/src";
```

`tones.ts`, `recipes.ts`, `site.ts` and `social.ts` hold class names Tailwind
has to see, which is what the `@source` line is for. Sites that don't use npm
can fetch the same file from `/theme.css` on the brand's Pages site (published by `.github/workflows/ci.yml` when `@hmziqrs/brand-core` is on npm).

`three` is an optional peer for the 3D scenes.

## What a site uses most

| Export             | What                                                                                                                                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/site`            | `defineSite(input)`: one site config per site (identity, nav, footer, socials, author, family, strings, credit, preset, newsletter, feeds, share images, icons, theme) and the helpers on it: `link`, `isCurrent`, `isExternal`, `topicTone`, `date`, `handle`; `mergeSite`, `familyMaterial`                                        |
| `/strings`         | `KitStrings`, the English defaults `kitStrings`, `resolveStrings`, `fill`: every word the kit's pieces write on their own                                                                                                                                                                                                            |
| `/credit`          | The kit's credit line: `CREDIT_LABEL`, `KIT_URL`, `resolveCredit`                                                                                                                                                                                                                                                                    |
| `/presets/hmziq`   | The kit maker's identity as an opt-in preset: `hmziq`, `hmziqSites`, `hmziqMaterial`. Only for hmziq's own sites                                                                                                                                                                                                                     |
| `/vocabulary`      | The types every piece speaks: `Picture`, `Link`, `NavItem`, `NavCta`, `FooterColumn`, `Social`, `Author`, `Newsletter`, `PostItem`, `TocItem`, `Channel`, `Width`, `Layout`, `Side`, `HeadingLevel`, `CategoryTone`                                                                                                                  |
| `/recipes`         | Class strings: `type` (display, title, headline, section, band, item, lede, body, small, label, number), `focusRing`, `measure`, `rail`, `iconSize`                                                                                                                                                                                  |
| `/social`          | The social registry: `socialPlatforms`, `platformOf`, `socialIcon`, `socialLabel`, `shareHref`, `shareOrder`                                                                                                                                                                                                                         |
| `/theme`           | The theme runtime: `themeInitScript`, `getTheme`, `setTheme`, `toggleTheme`, `onThemeChange`                                                                                                                                                                                                                                         |
| `/page`            | The page lifecycle: `onPage(setup)` and `mountEach(selector, mount)`                                                                                                                                                                                                                                                                 |
| `/paths`           | `joinBase`, `stripBase`, `absoluteUrl`                                                                                                                                                                                                                                                                                               |
| `/head`            | `headTags(page, site, ctx)`: every head tag on one origin                                                                                                                                                                                                                                                                            |
| `/structured-data` | JSON-LD: `webSite`, `blog`, `blogPosting` (with `isPartOf`), `collectionPage`, `breadcrumbList`, `person`, `organization`, `serializeJsonLd`                                                                                                                                                                                         |
| `/tokens`          | The theme precomputed for code that can't read CSS (Workers, React Native, email, OG renderers): `light` and `dark` colors as `hex`, `rgb`, `oklch`, `alpha` and `solid` (flattened over the background), `cssVars` (a token map the social renderers take), `radii`, `fontWeights`, `fontStacks`, `fonts` and `fontFiles()`         |
| `/email`           | Email-safe inline styles (`emailTokens`, `emailStyles`, `emailFonts`), `emailButton` and `renderEmailShell({ subject, siteName, siteUrl, unsubscribeUrl, bodyHtml, strings, preheader?, lang? })`, where `strings` is `{ reason(siteName), unsubscribe }` and the caller translates it. No Node or DOM: runs in Workers and browsers |
| `/icon-pack`       | `iconPackFiles`, `webManifest`                                                                                                                                                                                                                                                                                                       |
| `/icons/<id>/*`    | The rendered icon pack for each site in the hmziq preset (served only to sites using it)                                                                                                                                                                                                                                             |
| `/consent`         | `readConsent`, `writeConsent`, `onConsent`                                                                                                                                                                                                                                                                                           |
| `/format`          | `formatDate`, `isoDate`                                                                                                                                                                                                                                                                                                              |
| `/vite`            | `brandSite()` (serves `virtual:hmziq/site`) and `brandTextures()` for sites without the Astro integration                                                                                                                                                                                                                            |
| `/prose.css`       | The long-text styles under `[data-slot=prose]`                                                                                                                                                                                                                                                                                       |

Every module has its own export; there is no barrel. The full list is the
`exports` map in `package.json`.

## Stylesheets

The package root holds the stylesheets a kit or a site imports by file name.

| File                | What it holds                                                                                                    | Imported by                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `theme.css`         | `palette.css` and `system.css` in one import: the tokens every site shares. Tokens only                          | The Astro kit (`src/styles/index.css`), the Svelte kit (`src/app.css`), both site heads (as text), the svelte-app boilerplate |
| `palette.css`       | The hmziq palette's values for every token in `paletteTokens`                                                    | `theme.css`, `SiteHead` as its default palette                                                                                |
| `system.css`        | The semantic mapping: colors as CSS variables for light and dark, mapped to Tailwind utilities                   | `theme.css`, sites using their own palette                                                                                    |
| `rings.css`         | Movement for `data-move` rings in an SVG; `data-paused` and reduced motion stop it                               | Both kits' `rings` and `corner-rings` components                                                                              |
| `logo.css`          | Movement for a Wordmark or Mark with a look (`data-look`); the brand's own logo never moves                      | Both kits' `mark` and `wordmark` components                                                                                   |
| `book.css`          | The closed 3D book (`data-slot="book"`), its faces and edges                                                     | Both kits' `book` components                                                                                                  |
| `glass.css`         | The frosted surface (`data-slot="glass"`) and its frost, smoke, tint and clear looks                             | Both kits' `glass` components                                                                                                 |
| `materials.css`     | Metal drawn into shapes: a floor under the material keeps dark or light patches readable (`data-material-sheet`) | Both kits' `live-widget` components                                                                                           |
| `resolve-title.css` | Letters of a resolve title (`data-slot="resolve-title"`) resolving in from a blur                                | Both kits' `resolve-title` components                                                                                         |
| `live.css`          | The rolling number digits (`data-slot="rolling-number"`)                                                         | The Astro kit's `live-number` only                                                                                            |
| `live-carousel.css` | The live bento card (`data-slot="live-bento-card"`)                                                              | Both kits' `live-bento-card` components                                                                                       |
| `material-text.css` | Text set in a material (`data-slot="material-text"`)                                                             | Both kits' `material-text` components                                                                                         |
| `prose.css`         | Long-form text under `[data-slot="prose"]`, in the post, page and compact sizes                                  | Both kits' `prose` blocks                                                                                                     |

`live-carousel-scenes.js` is a Vite-only module: it imports its pictures as `./live-media/*.png?url`, which only Vite resolves.

## Custom palette

`theme.css` is two files: `system.css` holds the semantic mapping, the
light and dark variants and the Tailwind utilities every site needs, while
`palette.css` holds the hmziq palette's values. A site with its own colors
imports `system.css` and its own palette instead of `theme.css`:

```css
@import "@hmziqrs/brand-core/system.css";
@import "./palette.css";
```

A palette sets every token listed in `paletteTokens`
(`@hmziqrs/brand-core/palette`) in both `:root`/`.light` and `.dark`.
`hmziq-brand contrast` measures the pairs against `system.css`:

```sh
hmziq-brand contrast --theme src/palette.css
```

The Astro kit's `SiteHead` takes `palette` (the raw palette CSS) so the
head tags and `theme-color` follow the site's colors. Sites without the Astro
kit call `themeColors(paletteCss + systemCss)` from `@hmziqrs/brand-core/head`
for the same values. Point `theme` in `brand.config.ts` at the palette and
the colors rule skips it automatically.

The social card renderers in `@hmziqrs/brand-core/social/*` never read CSS:
they take a token map, and the site brings `@resvg/resvg-js` to draw with. Build it with `readTheme` from
`@hmziqrs/brand-core/color`, palette first, and pass one mode's tokens:

```ts
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { color, readTheme, svgPaint } from "@hmziqrs/brand-core/color";
import { settings } from "@hmziqrs/brand-core/social/settings";
import { signedCard } from "@hmziqrs/brand-core/social/signed";

const path = (specifier: string) => fileURLToPath(import.meta.resolve(specifier));
const paletteCss = readFileSync("src/styles/palette.css", "utf8");
const systemCss = readFileSync(path("@hmziqrs/brand-core/system.css"), "utf8");
const theme = readTheme(`${paletteCss}\n${systemCss}`);
const fontFiles = settings.fonts.map((name) => path(`@hmziqrs/brand-core/assets/fonts/${name}`));
const png = signedCard({ Resvg, fontFiles, color, svgPaint }, theme.dark, {
  width: 1200,
  height: 630,
  site: { name: "acme", symbol: "Ac", host: "acme.dev" },
  title: "Notes on building things",
});
```

Without CSS at hand (a Worker, a script that only has the site config), pass
`cssVars.dark` from `@hmziqrs/brand-core/tokens` as the map, and let
`signedSite(site, symbol)` take the wordmark, byline and host from a `defineSite`
config (`signedPath(url, site)` gives the path in the corner). `ctx` takes
`fontFiles` (paths, for `@resvg/resvg-js`) or `fontBuffers` (bytes, for
`@resvg/resvg-wasm`); either `Resvg` class fits `ctx.Resvg` without a cast.

`signedCard` and `signedCardSvg` take the map as their second argument; the
`render` functions in `/social/og`, `/social/banners` and
`/social/thumbnail` read it from `ctx.theme.dark`.

## Built, not source

The export map points at `dist/`, built by `bun run --filter @hmziqrs/brand-core
build` (tsup): the published package has to load in plain Node. A site's
`astro.config.ts` imports the Markdown plugins there, and Node refuses to
strip types from anything under `node_modules`. `bun install` builds it
(`prepare`). In a workspace or submodule, rebuild after editing `src/`:
`bun scripts/ensure-built.ts` rebuilds only when the source changed, and the
Astro integration warns in dev and fails a build when `dist/` is stale.

Versioned with `@hmziqrs/brand-astro`, `@hmziqrs/brand-check` and
`@hmziqrs/brand-svelte` as one fixed group.

Free for personal projects with a visible credit. Commercial use, or no credit, needs a paid license. See [LICENSE](./LICENSE).
