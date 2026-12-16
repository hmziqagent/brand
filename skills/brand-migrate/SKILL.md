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

- **`site.ts` (`defineSite`):** Single source of truth for site identity, `lang`, `url`, `basePath`, `nav`, `footer`, `socials`, `newsletter`, `feeds`, `og`, `icons: true`, `firebase`, `contactEmail`, `sitemap: "/sitemap.xml"`, and `strings` overrides (override kit strings once in `site.ts`, not per call site).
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

- Deploy static sites as assets-only Cloudflare Workers via `cf` (`cloudflare.config.ts` with `compatibilityDate: "2026-11-01"`, `previewUrls: true`, `htmlHandling: "force-trailing-slash"`, `notFoundHandling: "404-page"`; `domains` + `workersDev: false` when a custom domain is attached, otherwise `workersDev: true`). Use `bun run deploy`, `deploy:preview` (`cf previews deploy`), and `deploy:dry` (`cf deploy --dry-run`). `cf` needs Node 22.23+; set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Ship `_redirects` next to the assets. Every rule needs an explicit status; rules run before assets, so a rule shadows a file at the same path. Keep `/sitemap-index.xml` and `/sitemap-0.xml` redirecting 301 to the single `/sitemap.xml`.
- Ship `_headers` with `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` (`X-Robots-Tag: noindex` on staging only). Detach path blocks from `/*`: immutable hashed assets (`/_astro/*`, `/_app/immutable/*`), `version.json` revalidate (SvelteKit), 86400 stale-while-revalidate for og/covers/fonts/media, 3600 for manifest/robots/sitemap/feed/llms, and `/*.md` with `Content-Type: text/markdown`. The CSP allows Firebase Analytics: `www.gstatic.com` scripts ('unsafe-inline' included), `www.googleapis.com` + `firebaseinstallations.googleapis.com` + `www.google-analytics.com` connects, and `www.google-analytics.com` images.
- Analytics is disclosed by default and mounted by the kit `SiteLayout`. Configure it once in `site.ts` (`firebase`) or through the env contract in `.env.example` (`PUBLIC_ANALYTICS`, the seven `PUBLIC_FIREBASE_*` keys, `PUBLIC_TURNSTILE_SITEKEY`); opt out with `PUBLIC_ANALYTICS=false` or `firebase: false`. Never mount a page-local analytics component.
- Infra checklist: one `/sitemap.xml` endpoint (exclude raw/media/token paths), a `robots.txt` endpoint naming it, `/feed.xml`, per-page og images, markdown and text twins for pages, `/llms.txt`, and a real `404.html`. Emit the sitemap link in the head.
- New projects: `bun run new-project <svelte|astro> <folder>` is always static. Pass `--url`, `--domain`, `--worker`, and `--redirects-file` to set the site URL, custom domain, worker name, and redirect rules; `--static` stays accepted as a no-op. The generator writes `cloudflare.config.ts`, `_headers`, `_redirects`, and `.env.example`, then runs `hmziq-brand init` after install (with `--no-install` it prints the command instead).
- Standard pages come from the kit builders (`standardLegalDocs`, `standardContactPage`, `standardNotFoundPage`, `standardFaqIntro` with the `pagesMessages` adapter), bilingual from brand messages. Pass site facts as input and keep project strings in `messages/`. Pricing is opt-out: remove the pricing page and its nav/footer links when the site has nothing to price.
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
