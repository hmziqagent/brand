# Brand i18n plan

- **Date:** 2026-12-14
- **Kit version planned against:** 0.2.7
- **Target release:** 0.3.0 (breaking)
- **Status:** Planning is done, including a study of Easyquran's Paraglide setup ([section 5](#5-what-easyquran-teaches)). Phase 0 (spike) is next. Implementation waits on the spike and on the decisions in [section 12](#12-decisions-needed).

## Contents

1. [Goal](#1-goal)
2. [Requirements](#2-requirements)
3. [Architecture](#3-architecture)
4. [Verified behaviour](#4-verified-behaviour)
5. [What Easyquran teaches](#5-what-easyquran-teaches)
6. [Message packs and common vocabulary](#6-message-packs-and-common-vocabulary)
7. [Edge cases](#7-edge-cases)
8. [Guards](#8-guards)
9. [RTL, typography and formatting](#9-rtl-typography-and-formatting)
10. [Phases](#10-phases)
11. [Breaking changes](#11-breaking-changes)
12. [Decisions needed](#12-decisions-needed)
13. [Evidence](#13-evidence)

## 1. Goal

Every project that uses brand gets internationalization by default, the same way, through Paraglide. Common UI words are translated once in brand and reused by brand components and by projects. Projects keep full control of their own vocabulary.

## 2. Requirements

1. **Paraglide only.** Every project uses Paraglide for its JavaScript runtime. Brand messages, project overrides and per-instance labels are all Paraglide messages. The message JSON is the contract, so other runtimes can read the same files (Easyquran's Rust app already generates its tables from them).
2. **One central set of common messages** (accept, decline, save, cancel, close, next, previous, try again, copy, copied...), translated once in brand and importable by projects.
3. **Page content stays with the project.** Privacy, terms, about and FAQ text is passed in as data. Brand only owns the labels around it.
4. **Feature-specific text stays out of the common set.** Open-source library sites have no auth, so auth, app screens, donate and similar live in optional packs.
5. **Modularity.** A project can rename brand vocabulary for itself (for example the consent "Decline" button becomes "Nah" or "Deny", with its own Arabic), and a single component instance can override its labels.
6. **Brand can ship languages a project does not use.** Unused brand languages cost the project nothing.
7. **A project can add a language brand does not ship** by supplying the brand messages for it, through the same override mechanism as point 5.

## 3. Architecture

### 3.1 Brand messages are Paraglide messages

- Shipped as inlang message-format JSON in `@hmziqrs/brand-core/messages/<pack>/<locale>.json`.
- Flat snake_case keys with a `brandkit_` prefix, for example `brandkit_common_close`. Not `brand_`: Easyquran already has `brand_home_label`. No nesting and no dots, which avoids id collisions after Paraglide's id normalization and matches Easyquran's convention and its Rust key check.

### 3.2 Each project compiles brand messages with its own

Brand files come first in the project's `project.inlang/settings.json`, then the project's brand overrides, then its own messages:

```json
"pathPattern": [
  "./node_modules/@hmziqrs/brand-core/messages/common/{locale}.json",
  "./node_modules/@hmziqrs/brand-core/messages/kit/{locale}.json",
  "./node_modules/@hmziqrs/brand-core/messages/app/{locale}.json",
  "./messages/brand/{locale}.json",
  "./messages/{locale}.json"
]
```

- Files merge and the last file wins per key, so `messages/brand/en.json` overrides brand's English.
- Optional packs (the `app` line above) are listed only when the project uses them.
- Paraglide compiles one runtime per project, containing brand and project messages together.

### 3.3 Brand components import single message modules

- Each brand component imports exactly the messages it uses, one module each: `import { brandkit_common_close } from "$paraglide/messages/brandkit_common_close.js"`.
- Never `messages.js`, never the `m` namespace, and never a per-pack barrel. A barrel imported from many routes makes the bundler hoist every used message into one chunk that every page downloads (paraglide-js#668, quoted in Easyquran's `scripts/gen-message-namespaces.ts` header). A shared kit is imported from every route, so per-message imports are the only safe shape. Easyquran used narrow barrels only to avoid hand-writing imports in app code; brand components are written once.
- The brand Vite plugin pins `outputStructure: "message-modules"`. An unset value differs between dev and prod and crashed Easyquran's dev server (commit 2d47709c).
- The alias is a Vite `resolve.alias` set by the brand Vite plugin (SvelteKit) and the brand Astro integration, with a matching tsconfig `paths` entry for types. Not `kit.alias`: SvelteKit reports it as deprecated (seen in `bun run lint`). Not package.json subpath imports (`#...`): those resolve against the importing package's own `package.json`, so a file inside `brand-svelte` can't reach the project's output through them.
- Registry-copied components use the same import, so they work after copying. A project that bans direct message-module imports in its own source (Easyquran's `message-barrel-guard.test.ts`) must allowlist the brand alias.
- Messages are called during render, never at module scope. A module-scope call freezes the locale, and on the server shares it across requests.
- `brand-core` never imports the alias. Its text helpers (email shell, changelog labels, formatters) take messages or a locale as arguments, so they work outside Vite (for example the blog's Bun API).

### 3.4 Locale strategy

Adopted from Easyquran, with its known gaps closed:

- **The URL is the only source of truth.** Strategy `["url", "baseLocale"]`. No cookie, no localStorage, no Accept-Language redirect. HTML caches need no `Vary`, and server caches partition by locale (Easyquran keys them `__ui-<locale>`).
- **Every localized route has a locale prefix**, through a reroute allowlist. No "prefix-less" pages that render the base locale regardless of the user: in Easyquran, `/settings` is always English for an Arabic user, and client navigation from `/ar/...` to `/settings` gives mixed-language chrome.
- **Locale changes only through full document navigation.** Every link that crosses locales goes through one helper and carries `data-sveltekit-reload`; a guard bans hand-built `/ar` links (Easyquran builds them by hand in several places, for example `Nav.svelte:133`). Because of this, components need no reactive locale state.
- **`<html lang dir>` is set on the server** through `%lang%`/`%dir%` in the app shell and `transformPageChunk`. Portals (dialogs, tooltips) inherit it, so it must be right on first render. Components never read direction from an ancestor they do not own (Easyquran's Tweaks panel flipped for that reason, commit 20a35150).
- **Locale comes from `getLocale()`**, which reads AsyncLocalStorage on the server and the live URL on the client. Brand keeps an optional locale from Svelte context as an escape hatch.
- **Direction** comes from Paraglide's `getTextDirection()` (exported by Easyquran's generated `runtime.js:309`; Easyquran uses its own table instead). Language names come from `Intl.DisplayNames`.

### 3.5 Override layers

Lowest to highest:

1. Brand JSON (`node_modules/@hmziqrs/brand-core/messages/...`).
2. Project vocabulary and extra languages (`messages/brand/<locale>.json`).
3. Per-instance `labels` prop on a component, filled from the project's own Paraglide messages:

```svelte
<ConsentBanner labels={{ decline: consent_deny() }} />
```

Every component with text gets a `labels?: Partial<...>` prop. Existing single props (`label`, `submitLabel`, `copy`, `copied`, `placeholder`, `empty`) stay as shorthands. This replaces Easyquran's per-component copy resolvers (21 files, 3,711 lines, mostly forwarding).

### 3.6 Trade-off: no message references

Paraglide messages cannot point to other messages. So:

- A component uses `brandkit_common_*` directly when its wording is identical to the common word.
- A component gets its own key only when its wording differs, or when projects plausibly rename it project-wide (consent accept and decline, newsletter submit and similar).
- Renaming a common word for one component only, project-wide, needs the `labels` prop or a wrapper component.

### 3.7 Words that depend on context stay out of common

Arabic adjectives agree with the noun's gender, so a context-free "On" or "Off" does not exist: Easyquran uses مفعّل in `reader_on` and مفعّلة in `reader_stacked_on`. "Remove" (إزالة) and "Delete" (حذف) are different actions. Such words get component keys, not common keys.

### 3.8 Rich text

Sentences with links inside them (for example "agree to our {terms}") use Paraglide markup. Svelte renders them with `@inlang/paraglide-js-svelte`. Astro has no adapter, so brand renders the message's `.parts()` output itself. Easyquran uses no markup yet, so the spike must prove it. **Decided:** both kits render `.parts()` through one small helper (`segments()` in `@hmziqrs/brand-svelte/i18n/segments`, the same walk in Astro), so the kit needs no adapter package.

### 3.9 Other runtimes

Anything that reads `pathPattern` besides Paraglide must treat a missing file the way Paraglide does (skip it). Easyquran's Rust generator (`native/crates/eq-core/gen/i18n.rs`) fails on a missing file, so a project language brand does not ship would break the native build until that generator skips missing files.

## 4. Verified behaviour

Checked against `@inlang/paraglide-js` 2.23.2 and `@inlang/plugin-message-format` 4.4.1 as installed in Easyquran, plus Bun's `Intl`.

| Behaviour                                                                                                      | Source                                                               |
| -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Multiple `pathPattern` files merge; the last file wins per key.                                                | plugin-message-format README, "pathPattern"                          |
| A missing file for a locale is skipped.                                                                        | plugin-message-format `dist/index.js` (ignores `ENOENT`)             |
| Only the project's own locales are compiled, so brand files for other locales are never read.                  | `compile-project.js` (`getFallbackMap(settings.locales, ...)`)       |
| A message missing in a locale falls back silently along the fallback map (`ar-SA` to `ar` to the base locale). | `output-structure/message-modules.js` (`emitFallback`)               |
| A message missing in the base locale renders its id string, for example `brandkit_common_close`.               | `message-modules.js` (fallback returns the bundle id)                |
| Each message module contains every project locale; the other locales cannot be stripped at build time.         | Easyquran `about_heading.js`; `documentation/quran-system.md` Part 2 |
| inlang export and save tools write every merged message into the last `pathPattern` file.                      | plugin-message-format README, warning under "pathPattern"            |
| Plurals use `declarations`, `selectors` and `match` keyed by `Intl.PluralRules` categories.                    | plugin-message-format README, "Complex Messages"                     |
| Markup in messages is supported, with typed framework adapters for Svelte, React, Vue and Solid.               | paraglide-js README, "Rich Text"; `compile-pattern.js`               |
| `getTextDirection()` ships in the generated runtime.                                                           | Easyquran `src/lib/paraglide/runtime.js:309`                         |
| On the client, `getLocale()` reads the live URL, and its first call sets the locale.                           | Easyquran `runtime.js:161-190`                                       |
| `Intl.NumberFormat("ar")` gives Western digits (`12,345`); `"ar-SA"` gives Arabic-Indic (`١٢٬٣٤٥`).            | `bun -e` probe                                                       |
| `Intl.DateTimeFormat("ar")` output contains U+200F direction marks.                                            | `bun -e` probe                                                       |
| Easyquran's Rust generator reads the same `pathPattern` and fails on a missing file.                           | `native/crates/eq-core/gen/i18n.rs`                                  |

Not yet verified (Phase 0): loading brand JSON from `node_modules` in a real project, the alias import from `brand-svelte` in `node_modules` during Vite dev (dependency pre-bundling could bundle a second Paraglide runtime) and SSR, the chunk cost of brand messages on a root layout, and Astro static and server output.

## 5. What Easyquran teaches

Nine read-only audits of `~/os/easyquran` (request lifecycle, message organization, guards, docs and 319 i18n-related commits, RTL and formatting, SEO and language UX, translation quality, brand integration, bundling).

### 5.1 Adopt

| Practice                                                                                                                      | Easyquran source                                                             |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| URL-only locale; full-reload switches that keep query and fragment                                                            | `paraglide.config.js:5`; `documentation/quran-system.md` Part 2              |
| Per-message tree-shaking with a test that bans the global barrel                                                              | `scripts/gen-message-namespaces.ts`; `message-barrel-guard.test.ts`          |
| A catalog gate on every lint, test and build: key parity, placeholder parity, no empty values, no key in two files            | `scripts/check-i18n.mjs`; `package.json` `prelint`/`pretest`/`prebuild`      |
| Logical-properties guard with a sanity count and documented exemptions (`left-1/2` centering, `data-[side]`)                  | `logical-properties.test.ts:12-30`; `documentation/design-system.md:595-611` |
| Directional icons mirrored in one place                                                                                       | `components/icon/Icon.svelte:17-35`                                          |
| Bidi: `dir` from catalog metadata, never `dir="auto"` on catalog text; `unicode-bidi: isolate` on inline markers              | `VerseRow.svelte:106` (a real bug); `layout.css:1099-1100`                   |
| `Intl.RelativeTimeFormat(locale, { numeric: "auto" })` for relative dates                                                     | `src/lib/i18n/relative-time.ts`                                              |
| Arabic punctuation (، ؟ «») used consistently                                                                                 | all six Arabic catalogs                                                      |
| Plural messages with all six Arabic categories                                                                                | `landing_surah_ayahs` and three others                                       |
| Language-suggestion banner: client-only, from `navigator.languages`, never redirects, remembers the answer, syncs across tabs | `locale-suggest.svelte.ts`; `LocaleSuggest.svelte`                           |
| A publication matrix (which page exists in which locale) feeding hreflang and the sitemap                                     | `src/lib/i18n/marketing.ts`; `seo.ts:26-48`                                  |
| Server caches partitioned by locale                                                                                           | `hooks.server.ts:48-62`                                                      |
| Locale-independent `id`s on lists that drive DOM keys and structured data                                                     | commit 80bc4832                                                              |
| Checks as lint or CI gates, not copy unit tests                                                                               | `AGENTS.MD:12`                                                               |

### 5.2 Avoid

| Problem                                                                                                | Easyquran evidence                                         | Brand's answer                                         |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------ |
| Hand-built `/ar` links                                                                                 | `Nav.svelte:133`, the `Mod+,` shortcut, the palette        | One link helper plus a guard (section 8)               |
| Layout copy captured once at init, then mixed languages after client navigation                        | `(application)/+layout.svelte:37`                          | Prefixed routes and full-reload switches (section 3.4) |
| Prefix-less pages always in English                                                                    | `/settings` for Arabic users                               | Every localized route prefixed                         |
| hreflang hard-coded in the head, apart from the sitemap; duplicate hreflang made Google drop the group | `MarketingSeo.svelte:31-34`; commit 5e36f264               | One alternates function feeds head and sitemap         |
| English-only JSON-LD                                                                                   | commit 80bc4832                                            | Structured data built from messages                    |
| Stale barrels rewritten silently instead of failing                                                    | `i18n:namespaces:check` is never called                    | Brand check fails on stale generated output            |
| Placeholders inside plural variants never compared                                                     | `check-i18n.mjs` `signature()` returns `["text"]`          | Per-variant placeholder check                          |
| About 35 Arabic `{count}` messages with one fixed form ("2 صفحة")                                      | `reader_page_count`, `search_nav_place_count`              | A count input in Arabic must be a plural message       |
| 54 English terms with two or more Arabic translations                                                  | "Offline", "Try again", "Copied", "Open"                   | Glossary consistency check                             |
| No Arabic in the UI font; negative heading tracking applied to Arabic                                  | Onest has no U+0600-06FF range; `layout.css:74-89`         | Arabic font stack and tracking reset in `system.css`   |
| Digits depend on the engine                                                                            | `toLocaleString(locale)` in `ReadingGoals.svelte`          | Pinned `numberingSystem` (section 9)                   |
| Sorting ignores the UI locale                                                                          | `bookmarks/schema.ts:179` `localeCompare` without a locale | `Intl.Collator(locale)`                                |
| A broken build on master went unnoticed                                                                | commit 6f3d6adf                                            | CI builds and prerenders every locale                  |
| A size budget was added, then removed with no reason                                                   | commits be30becc, 9264fb1f                                 | Decide explicitly (section 12)                         |
| English copy kept outside the catalogs, then transcribed into Rust by hand                             | `base-english-copy.ts`; `static_copy.rs`                   | All text in catalogs                                   |

## 6. Message packs and common vocabulary

| Pack     | Contents                                                                                                                                                                                                                                                         | Loaded                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `common` | Context-free words (section 6.1)                                                                                                                                                                                                                                 | Always                                 |
| `kit`    | Labels of components every site may use: nav, theme, footer, consent, newsletter, share, post, topics, changelog, FAQ, docs, legal labels, dialog, sheet, sidebar, pagination, breadcrumb, calendar, carousel, combobox, spinner, settings rows, on/off switches | Always                                 |
| Optional | `app` (table, collection, shell, states, metrics, account), `auth`, `comments`, `notifications`, `command`, `questionnaire`, `donate`, `live`, `cv`, `pricing`                                                                                                   | Listed in `pathPattern` only when used |

Never in a pack: page content passed as data, demo and sample copy (`app-mock`, `donate-demo-wallet`, `live-pages`, `release-loop` samples), key names (Escape, Cmd).

Using a component without its pack fails at build time (missing export). That is intended.

### 6.1 Common vocabulary seeded from Easyquran's Arabic

| English                                                                                 | Arabic                                         | Status                                                       |
| --------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------ |
| Save / Saving…                                                                          | حفظ / جارٍ الحفظ…                               | Consistent in Easyquran                                      |
| Cancel                                                                                  | إلغاء                                          | Consistent (8 keys)                                          |
| Close                                                                                   | إغلاق                                           | Consistent                                                   |
| Back                                                                                    | رجوع                                           | Consistent                                                   |
| More                                                                                    | المزيد                                         | Consistent                                                   |
| Clear                                                                                   | مسح                                            | Consistent                                                   |
| Copy                                                                                    | نسخ                                            | Consistent                                                   |
| Copied                                                                                  | تم النسخ or نُسخ                                | Conflict; recommend تم النسخ                                 |
| Edit                                                                                    | تعديل                                          | Consistent                                                   |
| Delete                                                                                  | حذف                                            | Consistent                                                   |
| Try again                                                                               | إعادة المحاولة, حاول مرة أخرى, حاول مجددًا      | Conflict; recommend إعادة المحاولة (used by five keys)       |
| Open                                                                                    | فتح or افتح                                    | Conflict; recommend فتح                                      |
| Continue                                                                                | متابعة                                         | Consistent                                                   |
| Done                                                                                    | تم                                             | Consistent                                                   |
| Play / Pause                                                                            | تشغيل / إيقاف مؤقت                             | Consistent                                                   |
| Hide                                                                                    | إخفاء                                          | Consistent                                                   |
| Search                                                                                  | البحث                                          | Consistent as a title; a search button may need بحث (review) |
| No results                                                                              | لا توجد نتائج.                                  | Consistent; trailing period to decide                        |
| Settings, Language, Theme, Light, Dark, System                                          | الإعدادات، اللغة، السمة، فاتح، داكن، حسب النظام | Consistent                                                   |
| Accept, Decline, Submit, Menu, Next, Previous, Loading, Show, Skip, Saved, All, Details | —                                              | Not in Easyquran; translate fresh, then native review        |

Sign in and sign out (تسجيل الدخول / تسجيل الخروج) belong to the `auth` pack.

## 7. Edge cases

| Case                                                                                                         | What happens                                                                 | Brand's handling                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Brand ships `ar`, the project does not use it                                                                | Never read                                                                   | Nothing to do                                                                                          |
| The project adds `fr`, which brand does not ship                                                             | Brand's `fr.json` is skipped; `messages/brand/fr.json` supplies the messages | Supported for Paraglide; other readers of `pathPattern` must skip missing files (section 3.9)          |
| `fr` is only partly translated                                                                               | Missing messages silently show the base locale                               | Brand check: warning listing keys (error in strict mode)                                               |
| The project's base locale is one brand does not ship (a French-only site)                                    | Missing messages render their raw id                                         | Brand check: error                                                                                     |
| The project uses `ar-SA`, brand ships `ar`                                                                   | Brand's file is not found for `ar-SA`; falls back to the base locale         | Brand check: warning with the fix                                                                      |
| A brand upgrade adds messages                                                                                | Project-only languages fall back silently for the new keys                   | Shows as missing; warning, so upgrades do not break builds                                             |
| A brand upgrade removes or renames an overridden key                                                         | The override becomes an orphan message                                       | Brand check: warning                                                                                   |
| An override changes placeholders (`{count}` to `{n}`)                                                        | The sentence renders with a hole                                             | Brand check: error, per plural variant                                                                 |
| A plural message is overridden                                                                               | The whole message is replaced, all forms (Arabic has six)                    | Brand check: categories complete per `Intl.PluralRules`                                                |
| A project key uses the `brandkit_` prefix, or an inlang tool exports every merged message into the last file | Brand wording gets frozen in project files and upgrades stop applying        | `brandkit_*` keys allowed only in `messages/brand/`; error                                             |
| A component's pack is not in `pathPattern`                                                                   | Import fails                                                                 | Loud build error (intended)                                                                            |
| A brand component rendered from a root layout                                                                | Its messages land in the chunk every page loads                              | Global components (footer, consent, toasts) use only a few `common`/`kit` messages; measure in Phase 0 |
| Client navigation across locales without a reload                                                            | Mixed languages; `<html lang dir>` stays stale                               | Link helper with `data-sveltekit-reload` plus a guard                                                  |
| A route where `paraglideMiddleware` does not run                                                             | `getLocale()` returns the base locale                                        | Prefix every localized route; context escape hatch                                                     |
| A message called at module scope                                                                             | Locale frozen; shared across server requests                                 | Render-time calls only (section 3.3)                                                                   |
| Links inside a sentence                                                                                      | Markup in the message                                                        | Svelte adapter; Astro renders `.parts()`                                                               |
| Text rendered outside Vite (emails, API)                                                                     | No alias                                                                     | `brand-core` helpers take messages as arguments                                                        |
| Astro client scripts that change text (copy button, command palette, crypto donate)                          | Calling messages there ships every locale to the client                      | Server renders text into `data-*` attributes                                                           |
| Concurrent en and ar requests on one server                                                                  | AsyncLocalStorage per request                                                | No locale in module state; no strings in `setBrandSite`                                                |
| A context-dependent word in Arabic (On/Off, Remove/Delete)                                                   | One common translation is wrong somewhere                                    | Component keys, not common (section 3.7)                                                               |
| A count shown with a fixed Arabic form                                                                       | "2 صفحة" instead of "صفحتان"                                                 | Count inputs must be plural messages                                                                   |
| Arabic text with letter-spacing or uppercase classes                                                         | Spacing breaks letter joining; Arabic has no case                            | Tracking reset for `:lang(ar)` in `system.css`                                                         |
| UI font without Arabic glyphs                                                                                | The OS picks a fallback font                                                 | Arabic font in the brand stack, after the Latin face                                                   |
| Digits in `ar`                                                                                               | Western or Arabic-Indic depending on the tag and engine                      | Pinned `numberingSystem` (section 9)                                                                   |
| Dates in `ar`                                                                                                | Output carries U+200F marks                                                  | Keep them inside `<bdi>` or isolated spans; never string-compare formatted dates                       |
| Mixed-direction text (names, code, URLs in Arabic UI)                                                        | Punctuation jumps sides                                                      | `<bdi>` for user content, never `dir="auto"` on catalog text                                           |
| Sorting and search over translated text                                                                      | Locale-blind `localeCompare` and `toLowerCase`                               | `Intl.Collator(locale)`; Arabic folding (alef, ya, tatweel, diacritics)                                |
| Region-specific formatting (`en-GB` dates)                                                                   | Follows the Paraglide locale tag                                             | Full tag for `Intl`, language for messages                                                             |
| Shared server HTML cache                                                                                     | Wrong language served from cache                                             | Cache keys include the locale                                                                          |
| hreflang emitted twice, or head and sitemap disagree                                                         | Search engines drop the language group                                       | One alternates function; a test that head and sitemap agree                                            |
| Tailwind `@source` lists brand files one by one (Easyquran)                                                  | A new brand component silently has no CSS                                    | Brand ships one `@source` glob or CSS entry                                                            |

## 8. Guards

### 8.1 Brand i18n check (consumer side, in brand-check, run as a lint and CI gate)

Generalized from Easyquran's `check-i18n.mjs`, extended where Easyquran has gaps:

1. The base locale has every brand message from the packs in `pathPattern`: error.
2. Non-base locales missing brand messages: warning with the list (strict mode: error).
3. Key and placeholder parity with brand English, recursing into every plural and select variant: error.
4. Plural categories complete per locale, from `Intl.PluralRules(locale).resolvedOptions().pluralCategories`; `other` always present: error.
5. A numeric input in a non-English message must sit inside a plural message: warning.
6. Overrides of keys brand no longer has: warning.
7. `brandkit_*` keys only in `messages/brand/`: error.
8. Region-tagged project locale without a matching brand file: warning with the fix.
9. `pathPattern` order, plugin-message-format v4 or later, `outputStructure: "message-modules"`: error.
10. Untranslated text: a value equal to English, or (for non-Latin scripts) with no letter of the locale's script, with an allowlist for brand names, fonts and endonyms: warning.
11. Glossary consistency: one English term, one translation per locale, unless allowlisted: warning.
12. Arabic punctuation (ASCII `?` or `,` in Arabic text): warning.
13. Generated output is checked, never rewritten, in check mode: error when stale.
14. No import of `messages.js`, `_index.js` or the `m` namespace: error.
15. No hand-built locale prefixes in links (Easyquran's `nav-guard.test.ts` approach): error.
16. `rtl` rule (physical direction classes, with the exemptions in section 9 and `env()` values caught) and `literal-text` rule (literal text nodes, `aria-label`, `placeholder`, `title`, `alt` in scoped paths). Shipped as `warn` with `since` first.

### 8.2 Kit side (bun test and `bun run check`)

1. Every brand locale passes the checks in 8.1 against brand English.
2. No literal UI text in kit components, with an allowlist for demo files, key names and brand names.
3. No `"en-US"`, no `toLocale*()` without a locale, no `new Intl.*()` without a locale, no `localeCompare` without a locale.
4. Svelte and Astro kits use the same message keys (extend `check:parity`).
5. Kit components import messages only as single modules from the alias, and only inside render.
6. Storybook has a locale and direction toolbar (through Paraglide's `overwriteGetLocale`), with Arabic views for review.
7. A fixture project builds and prerenders en and ar in CI.

## 9. RTL, typography and formatting

- **Direction is never set today.** Both kits emit `<html lang dir>` on the server.
- **Physical to logical classes.** Audit counts, including legitimate ones: about 290 `ml-/mr-/pl-/pr-`, 175 `left-/right-`, 72 `text-left/right`, 42 `border-l/r`, 14 `rounded-l/r`. Exempt, as Easyquran does: `left-1/2` with `-translate-x-1/2` centering, `data-[side=…]` variants, decorative and canvas code. Logical classes with `env(safe-area-inset-left/right)` values are wrong in RTL and must be caught. The sheet and sidebar `side` prop API does not change.
- **Icon mirroring.** One mirrored set of directional icons inside the icon component, as Easyquran's `Icon.svelte` does. `cn-rtl-flip` is used in 14 kit files but defined nowhere (verified): define it in `system.css` or replace it with that set. Remove the calendar's `rtl:rotate-180`, which would then flip twice. Mirror the unmirrored arrows in docs-pager, not-found, post-card, nav-bar, docs-title, section-head and material-footer. The Astro kit has no RTL handling at all.
- **Behaviour.** Embla carousel `direction`; arrow keys in carousel, questionnaire and line-tabs.
- **Typography.** Add `:where(:lang(ar), [dir="rtl"]) { letter-spacing: normal; }` and an Arabic face after the Latin face in the body stack (Easyquran imports Noto Sans Arabic but applies it only by class). Check every brand font for Arabic coverage.
- **Digits.** One `formatNumber(n, locale)` helper with an explicit `numberingSystem` per locale, set by the project (decision in section 12). Quran-style ornamental numerals stay a project concern.
- **Dates and relative time.** Remove the English month arrays (`brand-core/src/format.ts`), the English relative-time words (`brand-core/src/app/format.ts`), calendar ordinals and the eight `en-US` defaults. Use `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat(locale, { numeric: "auto" })`.
- **Bidi.** A small helper: `<bdi>` around user content, `unicode-bidi: isolate` on inline markers, `dir` from catalog metadata only.
- **Collation and search.** `Intl.Collator(locale)` for sorting; an Arabic folding function with a shared fixture for search.
- **Plurals and sentences.** Remove the `{s}` hack, `post`/`posts` and `count()`. Replace about 15 sentence fragments (for example "Drop files here / or / choose them") with whole messages.

## 10. Phases

| #   | Phase                                                                                                                                                                                                                                                                                                                                                                                                  | Done when                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| 0   | **Spike** on a throwaway copy of Easyquran: brand JSON from `node_modules` in `pathPattern`; an override file; a project-only `fr` locale; single-message imports through the alias from `brand-svelte` dist in Vite dev (`optimizeDeps`) and SSR, with no second Paraglide runtime; the chunk cost of a brand component in the root layout; one Astro static and one server build; the markup adapter | Each point works or the architecture is revised |
| 1   | `brand-core` message packs (en and ar, seeded from section 6.1), the brand i18n check, Vite plugin and Astro integration helpers                                                                                                                                                                                                                                                                       | Section 8.1 checks pass on fixtures             |
| 2   | Brand repo's own `project.inlang` for storybook and tests; locale toolbar; fixture project in CI                                                                                                                                                                                                                                                                                                       | Storybook renders en and ar; CI builds both     |
| 3   | Migrate components, both kits together. Order: the ~22 that already read strings, ui primitives, Easyquran's set (SettingRow, SettingsSection, UsageMeter, LegalDocument, ContactPage, footer), the rest, optional packs. Add `labels` everywhere                                                                                                                                                      | Section 8.2 literal-text test at zero           |
| 4   | RTL, typography and `Intl` formatting                                                                                                                                                                                                                                                                                                                                                                  | `rtl` rule and locale test at zero in the kit   |
| 5   | Project generator scaffolds Paraglide and brand packs                                                                                                                                                                                                                                                                                                                                                  | A new project builds with en and ar             |
| 6   | Release 0.3.0: CHANGELOG Breaking and Migrate, regenerate registries and roster markup fixtures                                                                                                                                                                                                                                                                                                        | `bun run check` passes                          |
| 7   | Migrate the blog (adds Paraglide, en only), then Easyquran: rename `brand_home_label`; make its Rust generator skip missing files; allowlist the brand alias in its barrel guard; replace its generic keys with brand common; delete workarounds (ContactPage labels, the LegalDocument `cleanSummary`/`cleanHeading` regexes, the `note` hack); replace its per-file Tailwind `@source` list          | Both build and pass their checks                |
| 8   | Standard app setup taken from Easyquran: `createI18nHandle` (middleware gate plus `lang`/`dir` injection), `createLocalizedReroute`, the link helper, a locale context, `localizedAlternates` feeding both a `LocalizedHead` component and a sitemap builder, `LocaleSwitcher`, and `createLocaleSuggest` with eligibility, busy state and analytics injected                                          | Easyquran uses it                               |

## 11. Breaking changes

- Paraglide is required in every project that uses brand components.
- `site.strings` and `KitStrings` are replaced by brand messages (deprecated for 0.3.x, then removed).
- `setBrandSite` no longer carries any text.
- Registry-copied components must be copied again.

**Decided:** `site.topics.label` and `site.tags.label` stay. They map the project's own taxonomy, not kit text, and a project can call its own messages inside them. Kit pieces that exist only in Svelte (SettingRow, SettingsSection, UsageMeter and the other app blocks, IMPROVEMENT_PLAN Step 6) were migrated in Svelte only.

## 12. Decisions needed

1. **Arabic wording** where Easyquran disagrees with itself: "Try again" (recommend إعادة المحاولة), "Copied" (recommend تم النسخ), "Open" (recommend فتح), "Search" as a button (البحث or بحث). **Decided:** as recommended; search is البحث as a label and بحث on a button.
2. **Arabic digits:** Western (123) or Arabic-Indic (١٢٣) for UI numbers. Either way it is pinned with `numberingSystem`, because plain `"ar"` and `"ar-SA"` disagree. **Decided:** Western digits (`latn`) by default, overridable per locale with `setNumberingSystem`.
3. **Launch languages:** en and ar, or Urdu as well. **Decided:** en and ar.
4. **Phase 8** now or later. **Decided:** now.
5. **Arabic drafts:** start from Easyquran's existing Arabic (section 6.1), then a native review. **Decided:** as recommended; the Arabic packs still need the native review.
6. **Alias name** for the project's Paraglide output (`$paraglide` or another). **Decided:** `$paraglide`.
7. **Key prefix:** `brandkit_` (recommended; `brand_` collides with Easyquran). **Decided:** `brandkit_`.
8. **Canonical policy** for brand's head helper: self-canonical per locale (recommended default) or Easyquran's canonical-to-English, which conflicts with its own sitemap alternates. **Decided:** self-canonical per locale.
9. **Size budget:** whether brand's fixture project enforces a per-route JS budget, given Easyquran added one and removed it. **Decided:** not enforced.

## 13. Evidence

- Eight read-only audits of the kit on 2026-12-14: Svelte ui and components strings, Svelte blocks strings, Astro strings and parity, strings architecture, Easyquran i18n integration, Paraglide feasibility, RTL and formatting, tooling and consumers.
- Nine read-only audits of Easyquran's i18n on 2026-12-14: request lifecycle, message organization, tests and guards, docs and git history, RTL and formatting, SEO and language UX, translation quality, brand integration, bundling.
- Direct checks: Paraglide 2.23.2 compiler and runtime sources and plugin-message-format 4.4.1 (section 4); `getTextDirection` in Easyquran's generated runtime; `Intl` digit and date output in Bun; Easyquran's Rust generator failing on missing files; `brand_home_label` in Easyquran's catalog; `cn-rtl-flip` has no definition in any kit source `.css` or `.ts` file; `brand-svelte/src/lib/site.ts` keeps a module-level `current`; `brand-svelte` declares only CSS as side effects.
- Related: [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md) (ConsentBanner modularity, which the `labels` prop work overlaps).
