---
name: brand-migrate
description: Autonomous checklist and procedure for migrating any Astro or SvelteKit repository onto the @hmziqrs/brand-* design system, checker, and Cloudflare Workers deploy setup.
---

# Migrate a Repository to `@hmziqrs/brand`

Use this skill when migrating an existing Astro or SvelteKit project onto `@hmziqrs/brand-core`, `@hmziqrs/brand-astro` (or `@hmziqrs/brand-svelte`), and `@hmziqrs/brand-check`. Execute end to end without leaving workarounds or skipped checks.

## 1. Runtime & Packages

- **Bun only:** `bun install`, `bun add`, `bun run`, `bunx`. Never `npm`, `npx`, `yarn`, `pnpm`, or `node`.
- **Node floor:** `.nvmrc` at `22.23.4+` (Astro 7 + Node type stripping for `brand.config.ts` and `oxlint.config.ts`).
- **Install matching versions together** (pin all three to the same version, using a workspace `catalog` in monorepos):
  - `@hmziqrs/brand-core`
  - `@hmziqrs/brand-astro` (for Astro) or `@hmziqrs/brand-svelte` (for SvelteKit)
  - `@hmziqrs/brand-check` (devDependency)
- For Astro, map `#brand/*` to `@hmziqrs/brand-astro/*` in `package.json` `"imports"`.
- Remove legacy UI frameworks and themes (`daisyui`, `tailwind.config.*`, `@astrojs/tailwind`, hand-rolled icon packs in `public/favicon*` / `public/site.webmanifest`).
- Never edit files under `node_modules/@hmziqrs`. Fix kit gaps in `hmziqrs/brand` and release.

## 2. Config & Tooling

- **`site.ts` (`defineSite`):** Single source of truth for site identity, `lang`, `url`, `basePath`, `nav`, `footer`, `socials`, `newsletter`, `feeds`, `og`, `icons: true`, and `strings` overrides (override kit strings once in `site.ts`, not per call site).
- **`astro.config.ts`:** Wire `brand({ site: "./src/site.ts", check: "error" })`. Keep dev-only tools (such as `og-lab`) outside `src/` via `brand({ extensions: [...] })` so production builds never bundle them.
- **`brand.config.ts`:** Configure `web` scope (`paths`, `html: "dist"`, `stylesheet`, `profile: "hmziq"`, `enable: ["comments"]`) and a `repo` scope for `["comments", "suppressions"]` across scripts/packages.
- **`oxlint.config.ts` & `.oxfmtrc.json`:** Extend `@hmziqrs/brand-check/oxlint` + `oxlint/type-aware` and `@hmziqrs/brand-check/oxfmt.json` (print width 120). Repeat preset keys in `.oxfmtrc.json` so editors match the CLI.
- **`tsconfig.json`:** Extend `@hmziqrs/brand-check/tsconfig.strict.json` after the framework base tsconfig.
- **Root scripts:** Wire `lint` (`hmziq-brand lint`), `fmt` / `fmt:check` (`hmziq-brand fmt`), `brand:check` (`hmziq-brand check`), `brand:check:source` (`hmziq-brand check --no-html`), `check-types`, `test`, and `qa`.

## 3. Stylesheet & Tokens

- Tailwind v4 in CSS only (`@import "tailwindcss";` + `@import "#brand/styles/index.css";`).
- Tokens only: no `base-*`, no hex colors, no numbered Tailwind palettes, spacing on the kit's steps, radii by role (`rounded-control`, `rounded-card`, etc.). Concentric inner radii subtract the container inset: `rounded-control p-1` → `rounded-control-inner`, `rounded-card`/`rounded-overlay p-1` → `rounded-overlay-inner`, `p-2` → `rounded-card-inner`. Use `rounded-chip` for standalone keycaps/thumbnails. Never nest the same radius inside a padded rounded parent; compose shared components instead of hand-rolling.
- Dark mode is default (`<html class="dark">`); light mode must work cleanly.
- Zero hover/press/focus motion — feedback is color only.

## 4. UI Composition Rules

Before writing or editing UI, read `node_modules/@hmziqrs/brand-astro/src/index.ts` (or `brand-svelte`'s barrel) and `@hmziqrs/brand-core/recipes`. Compose kit components instead of hand-rolling markup.

- **Nothing above `<h1>`:** No kickers, eyebrows, category tags, dates, or repeated page titles above `h1`.
- **No footer subscribe forms or oversized signatures:** Never place a `<form>` or newsletter input inside `SiteFooter`, and keep the giant footer `signature` wordmark off (`signature: false`, now the kit default). Use `<NewsletterBand />` or a dedicated `/newsletter/` page instead. (`footer-form` rule enforces this.)
- **No default header descriptions:** Page and section headers carry no description text by default. `lede` is optional and appears only when deliberately passed; never require or auto-fill it, and never add a paragraph after every section heading. Omit visible `lede` descriptions on `SitePage` and `LegalDocument` (`About`, `Contact`, `Categories`, `Tags`, `Changelog`, `Newsletter`, `Unsubscribe`, `Privacy`, `Terms`). Keep page descriptions in `<head>` meta tags for SEO and social cards only. Reserve visible ledes for editorial articles (`PostArticle`, newsletter issues) and error/status pages (`404`, `500`). (`duplicate-lede` rule enforces utility pages.)
- **Containers:** One page-level `Container size="wide"` per section, aligned to header/footer. Never nest containers. Apply reading width (`max-w-[46rem]`) to text elements, never page wrappers.
- **Full-page embeds** (e.g. `/api-docs`): Use `min-height`, never fixed `100vh`, so `SiteFooter` never overlaps overflowing content.
- **URLs & SEO:** Match internal links to trailing-slash canonical URLs; keep `og` cards rendered via `@hmziqrs/brand-core/social/*` + bundled fonts; keep drafts out of production builds.
- **Changelog:** Use a single root `CHANGELOG.md` (Keep a Changelog) rendered via `changelogPage` from `@hmziqrs/brand-core/changelog`, with the newest version driving the footer badge and CI release deploys.
- **Zero code comments:** Only single-line `// why: ...` invariants when an external constraint requires it.

## 5. Deployment (Cloudflare Workers)

- Deploy static sites as assets-only Cloudflare Workers via `cf` (`cloudflare.config.ts`, `htmlHandling: "auto-trailing-slash"`, `notFoundHandling: "404-page"`, `runWorkerFirst: false`).
- Ship `public/_headers` with `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex` on staging, immutable caching for `/_astro/*`, and bounded `Cache-Control` for `/og/*`, feeds, and icons.
- If cutting over from Cloudflare Pages, detach the Pages custom domain, delete the leftover `CNAME` DNS record (`cf dns records delete`), deploy the Worker, then delete the legacy Pages project (`cf pages delete`).

## 6. Verification Gate

Do not finish until every check passes with zero errors:

1. `bun run lint`
2. `bun run fmt:check`
3. Production build (`astro build` / `vite build`)
4. `bun run brand:check` (both source and built HTML rules)
5. `bun run check-types`
6. `bun run test`
7. Visual check in both dark and light mode across desktop and mobile viewports.
8. Clean git status, no leftover branches or temp files.
