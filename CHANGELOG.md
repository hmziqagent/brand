# Changelog

Every release of the hmziq brand kit. `@hmziqrs/brand-core`, `@hmziqrs/brand-astro`, `@hmziqrs/brand-svelte` and `@hmziqrs/brand-check` share one version and ship together, each with this file. The site shows it at [brand.hmziq.rs/changelog](https://brand.hmziq.rs/changelog/).

The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the versions follow [Semantic Versioning](https://semver.org/). Each release is a `## [version] - YYYY-MM-DD` heading, an optional one-line title in italics, then `### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed` or `### Security` lists. Changes waiting for the next release go under `## [Unreleased]`. A change a site has to act on starts with `**Breaking:**` and has a `Migrate:` sub-item, so moving up a version means reading only those.

## [Unreleased]

## [0.2.7] - 2026-12-14

### Added

- `controls` rule in `@hmziqrs/brand-check` banning `rounded-pill` on button/input/select/textarea controls (switches excluded).
- Per-scope `ban` class list in `@hmziqrs/brand-check` (`brand.config.ts`) so projects can block legacy surface/motion tokens per scope.

## [0.2.6] - 2026-12-14

### Added

- `--radius-control-inner` concentric inner radius token (`max(2px, calc(var(--radius-control) - 4px))`) in `@hmziqrs/brand-core/system.css` and `rounded-control-inner` role in `@hmziqrs/brand-check`.

### Fixed

- `Segmented` in `@hmziqrs/brand-svelte` and `@hmziqrs/brand-astro` now uses `h-9 rounded-control border p-1` with `h-full rounded-control-inner` options so its height (36px) and corner radius align with `Button` in toolbars.

## [0.2.5] - 2026-12-13

### Added

- `ContactPage`, `AboutPage`, and `FaqDocument` data-driven page blocks in `@hmziqrs/brand-svelte` and `@hmziqrs/brand-astro`, backed by shared schemas and class maps in `@hmziqrs/brand-core/contact-page`, `@hmziqrs/brand-core/about-page`, and `@hmziqrs/brand-core/faq-document`.
- `tiktok` social platform in `@hmziqrs/brand-core/social`.
- `copyText` support on `ContactChannels` (Svelte and Astro) with `CopyButton`, and `cols: 2 | 3 | 4`.
- Source-level `above-h1` rule and locked `--text-*` / `--radius-*` token override guard in `@hmziqrs/brand-check`.

### Fixed

- `brand-astro` `SitePage` and `PageIntro` no longer emit an empty `actions` wrapper `<div>` when the `actions` slot is unused, eliminating 32px of phantom vertical space below the page heading.

## [0.2.4] - 2026-12-12

### Changed

- Keep oxide orange consistent across light and dark themes, with regression coverage for brand color roles.
- Contrast reports distinguish light-mode waivers from AA passes and continue to fail when dark-mode contrast misses the target. The Svelte color guide marks waived checks.

## [0.2.3] - 2026-12-11

### Added

- `SiteLayout` renders a "Skip to content" link (the new `nav.skip` string) as the first focusable element, shown on keyboard focus, and `<main>` has `id="main"`, in Astro and Svelte. Before, the first Tab landed on the logo.
- `brandLucide()` Vite plugin in `@hmziqrs/brand-core/vite` (wired into `brand()` and the Svelte kit) rewrites `@lucide/astro` and `@lucide/svelte` barrel imports into direct icon paths with a scanner-safe transform.
- `trailingSlash` option on `defineSite()` / `site.link()` and `applyTrailingSlash()` in `@hmziqrs/brand-core/paths`.
- `PostArticle` `aside` and `before-newsletter` slots (Astro) and snippets (Svelte), plus `recipes.railAside` in `@hmziqrs/brand-core`.
- `PictureCard` `fetchpriority` prop (forwarded by `PostList`) and `PostList` `leadAs` prop with `h1` allowed in `HeadingLevel`, in Astro and Svelte.
- `SiteFooter` `legal-after` slot (Astro) and snippet (Svelte), and `LegalDocument` `t.history` label override.

### Changed

- Prose links in `@hmziqrs/brand-core/prose.css` use `--brand-ink` so link contrast holds in both light and dark modes.
- `PictureCard` renders its `<h1>` before its media in DOM order when `as="h1"` while preserving visual card layout via CSS.
- Three.js scenes in `@hmziqrs/brand-core` split per scene kind with dynamic imports, package manifests declare `sideEffects` for tree-shaking, and Markdown code highlighting skips Shiki on documents without fenced code blocks.
- Hardened oxlint presets, `brand-check` rules, and strict Astro/Svelte typechecks, along with CI/CD pipeline gates, caching, Pages safety, and Cloudflare `_headers` security and `Cache-Control` rules.

### Fixed

- `brand()`'s Tailwind sources follow `import { X } from "@hmziqrs/brand-astro"`, narrowing named barrel imports to the files they reference, tracing extra source siblings, and skipping commented or type-only imports; `check: "error"` now fails the build when loaded kit files are missing from the generated Tailwind sources.
- `brand()` loaded the site module in development mode and without the site's `.env` files, so `import.meta.env` in `site.ts` was wrong during `astro build`. It now loads in the command's mode with the variables from `vite.envDir` (or the project root), and a site module that fails to load is a warning instead of an info line.
- Element ids in `ConsentBanner`, `NewsletterForm`, `CommandPalette`, `NavBar` menus, `LineTabs`, `CommentThread`, `PricingCompare`, `MagazineIndex`, `LiveWidget`, `CodeBlock` and `HorizonRings` came from `Math.random()`, `crypto.randomUUID()` or a process-wide counter, so every build and request changed them. They now count per page (`consent-1`, `consent-2`), and the Svelte `NewsletterForm` uses `$props.id()`.
- `brandTextures({ path })` serves textures in dev and emits them in a build under the given path, the same path client code requests, instead of always under `_brand/textures/`.
- The Markdown table plugin keeps GFM column alignment as `text-center` / `text-right` on header and body cells, and its scroll container is focusable (`tabindex="0"`, the kit's focus ring), so a keyboard can scroll a wide table.
- Canvas motion (the footer hatch and other `mountCanvas` pieces) stops requesting animation frames while off-screen or in a hidden tab and resumes without a time jump, instead of running a 60 fps loop on every page.
- `SiteFooter` deduplicates RSS links when an RSS feed link is already included in footer links.
- `opentype.js` SVG path serialization writes path commands directly instead of emitting `NaN` coordinates in generated wordmark, lockup, and icon SVGs.
- `hmziq-brand contrast` prints `waived` instead of `ok` for a pair that passes only because it is drawn in the brand color, so a low light-mode ratio is no longer shown as passing.
- `hmziq-brand fmt` and `hmziq-brand lint` remove their temporary `.hmziq-brand-*` config from the project root when interrupted (including SIGHUP and interrupts before the tool spawns), isolate concurrent temporary configs, and pass a repeated Ctrl-C on to oxfmt/oxlint instead of exiting before cleanup.
- New-project generation installs the current kit version and respects the age gate.

## [0.2.2] - 2026-12-09

### Fixed

- Floating `ConsentBanner` card uses `w-auto sm:w-full` so it stays inside `inset-x-4` on mobile viewports narrower than 416px instead of overflowing 1rem off the right edge.

## [0.2.1] - 2026-12-09

### Fixed

- Pack releases with `bun pm pack` before `npm publish` in CI so `workspace:` dependencies resolve to semver ranges instead of leaking `workspace:^` to npm.

## [0.2.0] - 2026-12-09

### Added

- `PostArticle` sticky `<aside>` with a `rail` slot (Astro) and `rail` snippet (Svelte), rendered whenever a TOC or rail content is present.
- `StatusPanel` block in `@hmziqrs/brand-astro` and `@hmziqrs/brand-svelte`, and `Turnstile` component in `@hmziqrs/brand-astro` synced with `getTheme`/`onThemeChange`.
- `pictureClass` prop on `PictureCard` (forwarded by `PostList`) in both Astro and Svelte, `clientRouter` on `SiteHeadProps`, and the root `.` export in `@hmziqrs/brand-astro`.
- `@hmziqrs/brand-core/tokens`: the light and dark colors precomputed as `hex`, `rgb`, `oklch`, `alpha` and `solid`, plus `cssVars`, `radii`, `fontWeights`, `fontStacks` and the bundled font files, for Workers, React Native, email templates and OG renderers that can't read CSS. A test keeps them in step with `palette.css` and `system.css`; `bun run --cwd packages/brand-core tokens` regenerates them.
- `@hmziqrs/brand-core/email`: `renderEmailShell`, `emailButton` and email-safe inline styles in the brand colors, with no Node or DOM dependency.
- `blog()` and `collectionPage()` in `@hmziqrs/brand-core/structured-data`, and `isPartOf` on `blogPosting()`.
- `signedSite(site, symbol)` and `signedPath(url, site)` in `@hmziqrs/brand-core/social/signed`: a signed card's wordmark, byline, host and path from a `defineSite` config.
- `@hmziqrs/brand-check/oxlint/server`: turns `no-console` off in `**/src/**` for APIs, workers and tools. `serverOverride(globs)` does the same for chosen folders of a monorepo.
- `scopes[].since` in `brand.config.ts`: a scope's own git revision for `comments` and `suppressions`, falling back to the top-level `since`.
- `hmziq-brand check` warns when a scope's `html` folder is missing or holds no pages, naming the HTML rules that did not run, instead of passing quietly.
- The shared oxfmt config ignores `**/dist/**`, `**/.astro/**`, `**/.expo/**`, `**/.turbo/**` and `**/.wrangler/**`.

### Changed

- `hmziq-brand lint` passes a local `oxlint.config.*` that already extends the presets with `-c` as it is, and otherwise adds only the presets it leaves out, so no preset is extended twice. The type-aware preset is added only when `oxlint-tsgolint` is installed.
- `hmziq-brand hook` runs oxlint with the same presets and flags as `hmziq-brand lint`, `--type-aware` included when `oxlint-tsgolint` is installed.
- `hmziq-brand fmt` merges a local `.oxfmtrc.json` or `.oxfmtrc.jsonc` on top of the shared config, adding its `ignorePatterns` to the shared ones, instead of letting it replace the shared config.
- **Breaking:** `@hmziqrs/brand-check` needs Node 22.18 or later, the first Node that strips types from `brand.config.ts` and `oxlint.config.ts` by default.
  - Migrate: upgrade Node to 22.18 or later, or run `hmziq-brand` with Bun.

### Fixed

- `Resvg` from `@resvg/resvg-js` (or `@resvg/resvg-wasm`) fits `Ctx["Resvg"]` in `@hmziqrs/brand-core/social/parts` without `as unknown as`. `Ctx` takes `fontBuffers` as well as `fontFiles`.

## [0.1.0] - 2026-12-09

_First release on npm_

### Added

- `@hmziqrs/brand-core`, `@hmziqrs/brand-astro`, `@hmziqrs/brand-svelte` and `@hmziqrs/brand-check` are on npm. Install them with `bun add` instead of a `vendor/brand` git submodule.
- `hmziq-brand`, the brand check's command: `check` runs the source rules and the built-page rules, `contrast` measures a palette in light and dark, `lint` and `fmt` run oxlint and oxfmt with the shared presets, `init` writes the config files for a new repo, and `hook` checks the file an editing agent just wrote.
- One brand config, `brand.config.ts` (or `"brand"` in `package.json`), found by walking up from the file being checked. Named scopes set the paths, the built pages, the stylesheet, a `hmziq` or `core` rule profile, extra rules, exemptions and warn-only rules, and unknown keys are errors. `hmziq-brand check`, `brand()` and the hook all read it.
- Shared presets in `@hmziqrs/brand-check`: `./oxlint`, `./oxlint/type-aware`, `./oxfmt.json` and `./tsconfig.strict.json`, a strictness-only overlay that leaves each framework's own tsconfig base in charge.
- A palette contract for sites in other colors: `theme.css` is now `palette.css` (the colors) plus `system.css` (type, radii, spacing, layers). Components draw with `--brand`, `--on-brand`, `--brand-ink`, `--brand-display` and `.band-brand`; a site swaps `palette.css`, sets `theme` in its brand config, and `hmziq-brand contrast` checks every pair and any missing token. `SiteHead` takes its `theme-color` from the palette, and `@hmziqrs/brand-astro/styles/base.css` is the kit without the hmziq palette.
- `@hmziqrs/brand-core/social/*` (`parts`, `settings`, `signed`, `og`, `banners`, `thumbnail`): the link-card renderers, so a site draws its own social cards. `@hmziqrs/brand-core/assets/fonts/*`: the Onest and JetBrains Mono files they measure and render with.
- A changelog any project can keep: write `CHANGELOG.md` in Keep a Changelog format, like this one, and `<ReleaseTimelinePage {...changelogPage(markdown)} />` renders it, newest release open, with counts, search and kind filters once there are two releases. `parseChangelog` (which skips `[Unreleased]` and the link references), `unreleasedChanges`, `hasRelease`, `changelogPage` and `changelogSummary` (the latest version and the totals, for footers and link cards) are in `@hmziqrs/brand-core/changelog`, for Astro and Svelte alike.
- This changelog and its page on the brand site. The Astro and SvelteKit boilerplates start with a `CHANGELOG.md` behind their changelog page, announcement bar and footer version.

### Changed

- **Breaking:** the brand check's command is `hmziq-brand`, not `brand`.
  - Migrate: replace `bunx brand check` with `bunx hmziq-brand check` in scripts and CI.
- **Breaking:** kickers and eyebrows are gone: the `Kicker` block, `type.kicker`, and the `kicker` and `eyebrow` props and slots on sections, heroes, cards and site blocks. A heading carries itself.
  - Migrate: delete those props and slots; put anything that still matters in the heading or the lede.
- **Breaking:** `theme.css` is now two imports, `palette.css` and `system.css`. Stylesheets that import it keep working, but code that reads its text, such as `theme.css?raw` passed to `readTheme`, finds no tokens.
  - Migrate: import `@hmziqrs/brand-core/palette.css?raw` and `@hmziqrs/brand-core/system.css?raw` and pass the two, joined, to `readTheme`.
- The brand orange is one color in light and dark. Text drawn in it is held to AA contrast in dark mode, where it is read most; a palette that gives `--brand-ink` its own color is held to AA in both modes.
- LinkedIn draws its mark from the social registry in footers, share bars, bylines and contact rows, instead of its written name.
- `@hmziqrs/brand-astro/integration` and `@hmziqrs/brand-check` ship compiled JavaScript, so Node-run Astro builds load them; the `hmziq-brand` command runs on Node 22.12 or later and on Bun.
- `@hmziqrs/brand-check` is an optional peer of `@hmziqrs/brand-astro`: install it to have `brand()` check built pages.
- Source checks skip what `.gitignore` ignores, and allow `/// <reference>` lines, `/* why: */` block comments and `@ts-expect-error` with a description.

### Removed

- `scripts/consumer-update.ts` and `brand()`'s version notice, which read the git tags of a `vendor/brand` submodule. Read this file in `node_modules/@hmziqrs/brand-core` instead.

### Fixed

- A code block with no title bar kept its copy button over the first line of code. The button now sits on the page color with room kept at the end of the line, in Astro and Svelte, in `Prose` and `CodeBlock`.
- `brand()`'s check of built pages ignored the site's settings. It now uses the same brand config as `hmziq-brand check`, scope by scope, and still honours `exempt` and `warn` under `brand.check` in `package.json`.
- Registry items asked for `@hmziqrs/brand-core@0.0.0`, which was never published. They ask for the released version.

[Unreleased]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.2.4...HEAD
[0.2.4]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.2.3...@hmziqrs/brand-core@0.2.4
[0.2.3]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.2.2...@hmziqrs/brand-core@0.2.3
[0.2.2]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.2.1...@hmziqrs/brand-core@0.2.2
[0.2.1]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.2.0...@hmziqrs/brand-core@0.2.1
[0.2.0]: https://github.com/hmziqrs/brand/compare/@hmziqrs/brand-core@0.1.0...@hmziqrs/brand-core@0.2.0
[0.1.0]: https://github.com/hmziqrs/brand/releases/tag/@hmziqrs/brand-core@0.1.0
