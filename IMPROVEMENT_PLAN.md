# Brand kit modularity audit and improvement plan

- **Date:** 2026-12-14
- **Kit version audited:** 0.2.7 (the working tree, including the uncommitted SettingRow fix)
- **Revised:** 2026-12-15, to build on [I18N_PLAN.md](I18N_PLAN.md). Where the two differ, I18N_PLAN wins.
- **Status:** The audit is done. Implementation waits on the decisions in [section 10](#10-decisions-needed) and, from step 3 on, on I18N_PLAN Phases 0 to 2 ([step 2](#step-2-wait-for-the-i18n-foundation)).

## Contents

1. [Why this audit](#1-why-this-audit)
2. [Scope and method](#2-scope-and-method)
3. [Summary](#3-summary)
4. [SettingRow fix review](#4-settingrow-fix-review)
5. [Ranked findings](#5-ranked-findings)
6. [Detailed findings](#6-detailed-findings)
7. [The primitive layer](#7-the-primitive-layer)
8. [Implementation plan](#8-implementation-plan)
9. [Breaking changes register](#9-breaking-changes-register)
10. [Decisions needed](#10-decisions-needed)
11. [Coverage: checked and found fine](#11-coverage-checked-and-found-fine)
12. [Evidence](#12-evidence)

## 1. Why this audit

Easyquran (SvelteKit, consumes `@hmziqrs/brand-svelte` 0.2.7 from npm) hit two dead ends in one day.

1. **ConsentBanner couldn't be reused.** `packages/brand-svelte/src/lib/components/consent-banner.svelte` and `packages/brand-astro/src/components/consent-banner.astro` fuse three things:
   - the surface (floating card or bar, ring, shadow, position);
   - fixed content (Cookie icon, title, lede, policy link);
   - fixed behaviour (Decline and Accept always rendered, a `readConsent`/`writeConsent` storage key).

   Easyquran needed an informational "analytics is essential and always on, here's why" notice with one "Got it" button and the policy link. There is no lower-level `Banner` to compose, and `labels` can rename the buttons but not remove them. Easyquran ended up hand-rolling an off-brand sonner toast.

2. **SettingRow overlapped its content.** In the horizontal layout of `packages/brand-svelte/src/lib/blocks/app/settings/setting-row.svelte`, the control column was `min-w-0 … sm:items-end`. A nowrap Button next to a long description overflowed left and covered the text. The inner `flex flex-wrap` had no gap between controls, and consumers can't style the control column. A fix is uncommitted in this repo; [section 4](#4-settingrow-fix-review) reviews it.

The pattern: composites with no primitive underneath and no escape hatches, so consumers either hack around them or hand-build markup. That breaks the "compose existing components" rule in AGENTS.md. This document lists every case found, the primitive layer that fixes them, and the order to build it in.

## 2. Scope and method

**Scope.** Every piece in `packages/brand-roster/pieces.json` (groups brand, site, content and app), both kits (`brand-svelte`, `brand-astro`), the shared props in `packages/brand-core/src/props/`, and how consumers integrate the kit:

- easyquran (`~/os/easyquran/web`, SvelteKit, npm consumer of the Svelte kit);
- the blog (`~/os/blog`, Astro consumer of the Astro kit);
- hmziq.rs (`~/os/hmziq.rs`);
- the in-repo boilerplates (`boilerplates/svelte-app`, `boilerplates/astro-app`) and the generator (`scripts/generator/`).

**Method.**

- Five parallel auditors, one per roster group (brand, site, content, app) plus one for consumer integration, and a coordinator who reviewed SettingRow and ConsentBanner directly. Audit only: no files in this repo or in any consumer were changed.
- Layout claims were rendered, not reasoned from classes. Pieces were rendered in Svelte Storybook, the astro-app `/kit` gallery and the svelte-app boilerplate, driven by headless Chromium. Stress was injected into the live page: long unbroken strings, Arabic copy with `dir="rtl"`, several controls in one slot, nowrap controls, and widths 320, 639/640/641 (sm edge), 767/768 (md), 1023/1024/1025 (lg edge), 1280 and 1600. Every rendered finding below states its measurement.
- Not rendered: the Astro ConsentBanner. The `/kit/site` gallery page never reached network idle, so its findings rest on classes that are identical to the Svelte twin's.

**Relation to I18N_PLAN.** [I18N_PLAN.md](I18N_PLAN.md) is the source of truth, and this plan builds on it.

- I18N_PLAN owns all kit text, locale and direction: brand messages compiled by Paraglide into each project, `brandkit_` keys, the `labels` prop, `<html lang dir>`, the RTL sweep and its `rtl` rule, icon mirroring, bidi, `Intl` formatting and numerals. It also owns release 0.3.0 and its breaking changes.
- This plan owns structure: primitives, slots and snippets, `...rest` and `data-slot`s, layout under stress, the package surface, Tailwind sourcing, consumer tooling, and behaviour (hotkeys, storage keys, callbacks).
- Whatever this plan builds or rebuilds meets I18N_PLAN's standards in the same change. Every string is a brand message imported as a single module and called at render time (I18N_PLAN 3.3), and every component with text takes a `labels` prop (3.5). Counts are plural messages and sentences are whole messages. User content such as names and emails sits in `<bdi>`, code and URLs take `dir="ltr"`, and catalog text never takes `dir="auto"`. Classes are logical and `Intl` calls pass a locale (I18N_PLAN section 9). Astro client scripts never call messages; the server renders their text into `data-*` attributes (I18N_PLAN section 7). Directional icons use I18N_PLAN's mirroring, numbers use its `formatNumber`, sorting uses `Intl.Collator(locale)`, and search uses its Arabic folding. A piece rebuilt before I18N_PLAN Phase 4 ships them switches in Phase 4 ([step 2](#step-2-wait-for-the-i18n-foundation)). I18N_PLAN Phases 3 and 4 then treat that piece as done.
- The text and RTL problems this audit found are handed to I18N_PLAN as lists in [6.6](#66-cross-cutting-sweep-lists). This plan does not fix them on its own.

**Path key.** Paths are shortened throughout:

- `sv/` = `packages/brand-svelte/src/lib/`
- `as/` = `packages/brand-astro/src/`
- `core/` = `packages/brand-core/src/`
- `eq/` = `~/os/easyquran/web/`

**Severity.**

- **P0:** a consumer is blocked, or forced to hand-roll off-brand markup.
- **P1:** likely to bite a real consumer soon.
- **P2:** polish or consistency.

**Categories.**

- **A. Fused composite:** surface, content and behaviour in one component with no exported lower-level primitive.
- **B. Hard-coded content:** actions, icons, strings or button sets that should be a snippet or slot, an `actions` prop, or optional. Test: can a consumer render it with zero buttons, one button, or a custom button?
- **C. No escape hatch:** only the root takes `class`; inner parts can't be adjusted; no `data-slot` on inner parts; the Svelte root doesn't spread `...rest`.
- **D. Layout fragility under stress:** long strings, nowrap controls, several controls, RTL, 320px, breakpoint edges.
- **E. Behaviour coupled to globals:** hard-wired storage keys, window events or hotkeys, and hard-coded copy. Copy goes to I18N_PLAN ([6.6](#66-cross-cutting-sweep-lists)).
- **F. Kit API drift:** Svelte and Astro twins that differ in props, slots, callbacks or defaults, or props declared in the shared type but ignored.
- **G. Consumer integration friction.**

## 3. Summary

- **The ConsentBanner and SettingRow problems are not one-offs.** About 30 composites across all four groups fuse content or behaviour with no primitive underneath, and about 55 Svelte pieces don't spread `...rest` or tag their inner parts.
- **Three package-level gaps make it worse in the npm Svelte kit.** It exports no `ui/*` primitives. It ships no Tailwind `@source`. And its `ui/*` classes depend on custom variants in `shadcn-svelte/tailwind.css` that consumers aren't told to import. So consumers copy primitives and the copies drift: easyquran has 22 local ui copies, 18 of the 69 kit files it reaches are unsourced, and its checkbox is transparent when checked.
- **Kit copy can't be localised.** The site config and strings live in a module-global singleton (`sv/site.ts`), and many strings aren't in it at all, so easyquran's Arabic pages render English kit copy. I18N_PLAN fixes this with brand messages; this plan adds no strings layer of its own.
- **RTL is broadly broken** by physical classes (`ml-auto`, `left-0`, `border-l`, `pr-*`, `text-left`) in all four groups, including the kit's own Switch. I18N_PLAN owns the fix (section 9); [6.6](#66-cross-cutting-sweep-lists) lists what this audit rendered.
- **Long strings overflow most text columns**, because no type recipe sets `overflow-wrap` and many flex/grid text columns lack `min-w-0`. Measured page overflow at 320px ranges from 299px to 1575px.
- **brand-check can't see consumer drift.** Consumer scopes are hand-listed, the `controls` rule only matches raw tags, and the kit exempts its own `ui/**`, which itself fails easyquran's ban list (67 banned classes).
- **The fix**, on top of I18N_PLAN, is a primitive layer (Banner first), a package surface (`./ui/*`, `sources.css`, `variants.css`) and a few repo-wide sweeps. [Section 8](#8-implementation-plan) orders the work so each step passes the repo's own gates.

## 4. SettingRow fix review

The diff under review (`sv/blocks/app/settings/setting-row.svelte:100-101`):

```diff
-<div class="flex min-w-0 flex-col items-start gap-2 sm:items-end">
-  <div class="flex flex-wrap items-center">
+<div class="flex min-w-0 flex-col items-start gap-2 sm:max-w-[60%] sm:shrink-0 sm:items-end">
+  <div class="flex flex-wrap items-center gap-2 sm:justify-end">
```

Rendered with the "Row, horizontal" story, a long description and stand-in nowrap buttons. "Gap" is the space between the text column and the nearest control; a negative gap is an overlap. "Before" swaps the old classes back in on the same page.

| Case                                              | Width | Before                         | After                          |
| ------------------------------------------------- | ----- | ------------------------------ | ------------------------------ |
| One normal button ("Download offline pack")       | 641   | −76px (overlap)                | +32px                          |
| Three buttons plus a Switch                       | 641   | +12px, no gap between controls | +32px, wraps with `gap-2`      |
| Unbroken URL as the description, one button       | 641   | not measured                   | +32px                          |
| Arabic label, description and button, `dir="rtl"` | 641   | not measured                   | +32px                          |
| One button wider than 60% of the row              | 1024  | not measured                   | +32px                          |
| One button wider than 60% of the row              | 641   | not measured                   | **−17px (overlap)**            |
| One button wider than the row (stacked layout)    | 320   | not measured                   | **overflows the row by 114px** |

**Verdict.** The fix is right for the reported case. Two cases still break, because `sm:items-end` is unsafe alignment: a control wider than its column overflows toward the start, over the text.

**Add before committing:**

- Change `sm:items-end` to `sm:items-end-safe` (Tailwind 4.3 ships `items-end-safe`), so overflow goes to the inline end instead of over the text.
- Optionally let buttons in the slot wrap (for example `*:data-[slot=button]:whitespace-normal`), so a long label never forces overflow.
- Add a stress story ("Row, long description" with a wide control) so the case stays covered.
- Add a `[Unreleased]` Fixed entry to `CHANGELOG.md`.

**Other SettingRow issues in the same file (not in the diff):**

- "Saving" (`:78`), "Saved" (`:82`), "Couldn't save." and "Try again" (`:88-89`) are hard-coded, so easyquran's Arabic settings show English status text. They become brand messages when step 6 rebuilds SettingRow on FieldRow (I18N_PLAN Phase 3).
- The retry button renders even when `onRetry` isn't passed (`:89`).
- The root doesn't spread `...rest`, and neither column has a `data-slot`, so consumers can't target the control column.
- The vertical layout's status row (`:115`, `flex flex-wrap items-center`) has no gap.
- The horizontal layout duplicates `ui/item` (ItemContent/ItemActions) and the vertical layout duplicates `ui/field` instead of composing them (see [FieldRow](#74-other-primitives)).

## 5. Ranked findings

Most severe first. Sections 6.1 to 6.5 have the full evidence for each row.

| #   | Sev | Piece                                                 | Kit       | Cat     | Evidence                                                                                                                                                                                                                                                                                                             | Who hits it                                                                                                                 | Fix                                                                                                                                            |
| --- | --- | ----------------------------------------------------- | --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | P0  | `ui/*` primitives                                     | sv        | G, F    | brand-svelte `package.json` exports only `.` and `./styles/kit.css`; `sv/index.ts` exports no `ui/*` and no Toaster (`confirm-action.svelte:7` imports svelte-sonner directly)                                                                                                                                       | easyquran keeps 22 local ui dirs, all drifted (select-trigger was `rounded-pill bg-surface` with zoom/slide until f6db00d8) | Add a `"./ui/*"` export; nothing else blocks it. Upstream easyquran's select-item and tooltip fixes first                                      |
| 2   | P0  | Tailwind sourcing                                     | sv        | G       | `sv/styles/kit.css:1-3` has no `@source`; `eq/src/routes/layout.css:5-12` hand-lists files (edited in 5 commits)                                                                                                                                                                                                     | easyquran today: 18 of 69 reachable kit files unsourced; CopyButton's Tooltip loses 7 classes                               | Ship `styles/sources.css` (`@source "../"` plus core), measured +11.9 KB gzip; later, source scanning in the brand Vite plugin (I18N_PLAN 3.3) |
| 3   | P0  | Undocumented CSS dependency                           | sv        | G       | kit ui uses `data-checked:` and `data-open:` (`sv/ui/switch/switch.svelte:22,30`), which only work with the custom variants in `shadcn-svelte/tailwind.css`; the kit docs show the wrong import (`sv/docs/introduction.svelte:7`)                                                                                    | easyquran's checkbox is transparent when checked (rendered)                                                                 | Ship `styles/variants.css` and import it from `sources.css`                                                                                    |
| 4   | P0  | ConsentBanner                                         | both      | A, B, E | Cookie icon, lede and policy text fixed (`sv/components/consent-banner.svelte:86-92`, `as/components/consent-banner.astro:62-67`); Decline and Accept always render (`:119-121` / `:95-97`); shown only when `readConsent(key) === null`, no `open` or reopen                                                        | easyquran's notice became a hand-rolled sonner toast (`eq/src/lib/boot/analytics-notice.ts`)                                | Banner primitive plus `mode="notice"` ([7.1](#71-banner), [7.2](#72-consentbanner-rebuilt-on-banner))                                          |
| 5   | P0  | Kit strings                                           | both      | E       | `sv/site.ts:4-16` keeps config and strings in a module-level `let current` shared by every SSR request; many literals sit outside KitStrings (6.6)                                                                                                                                                                   | easyquran `/ar` pages render English kit copy                                                                               | Owned by I18N_PLAN: brand messages, `labels` props, no text in `setBrandSite`                                                                  |
| 6   | P0  | Auth blocks                                           | sv        | A, B, E | `sv/blocks/app/auth/sign-in-form.svelte:64-111`: fixed copy, fixed `id="email"` and `id="password"`, fixed fields and submit; ProviderButtons are links only (`provider-buttons.svelte:27,35`); AuthField isn't exported                                                                                             | easyquran hand-rolled about 600 lines of auth UI                                                                            | `labels` prop backed by I18N_PLAN's `auth` pack, `fields`/`actions` snippets, ids from `$props.id()`, provider `onclick`, export AuthField     |
| 7   | P0  | SettingsSection                                       | sv        | A, C    | `settings-section.svelte:6-19` doesn't spread `...rest`; the card (`:39`) has no data-slot or class hook; the footer (`:43-47`) has no padding or border; no header actions                                                                                                                                          | easyquran hand-rolls `px-4 py-4 sm:px-6` 15 times and the footer 3 times; so does the kit's own boilerplate                 | SettingsBlock and SettingsFooter primitives, rest spread, `actions`                                                                            |
| 8   | P0  | Pricing tiers                                         | both      | B       | `core/data.ts:92-106`: PricingTier has `cta` but no `href`; `pricing-compare.svelte:74` passes one `{href}` to every tier; AboutEssay reuses one href (`about-essay.svelte:56,70`)                                                                                                                                   | any page with Free and Pro plans                                                                                            | Per-tier `href` or action, falling back to the page `href`                                                                                     |
| 9   | P1  | Long-string overflow                                  | both      | D       | No `overflow-wrap` in core CSS or the type recipes (`core/recipes.ts:2,8`); text columns lack `min-w-0` (`hero.svelte:49`). Rendered at 320px: Hero +479px page overflow, PostCard +592, DetailList +299, CatalogCard +1575, Notice content 647px inside 256px; ConsentBanner bar buttons off-screen at 768 and 1024 | anyone with URLs, ids or long words                                                                                         | `[overflow-wrap:anywhere]` in the type recipes; `min-w-0` or `minmax(0,1fr)` on text columns                                                   |
| 10  | P1  | RTL physical classes                                  | both      | D       | Rendered breakage in NavBar `align="end"`, PostContents rail, DocsNav, ReleaseTimeline, PullQuote, CommentThread, FilterChip, AppTableFrame, AuthLayout, hero scrims, PricingCard badge, pager and back arrows, Command (full list in 6.6)                                                                           | easyquran (Arabic)                                                                                                          | Owned by I18N_PLAN (section 9, Phase 4, its `rtl` rule), except the pieces this plan rebuilds (6.6); evidence in 6.6                           |
| 11  | P1  | Switch (ui)                                           | sv        | D       | `sv/ui/switch/switch.svelte:30-31`: the RTL translate loses to the size group variant; the thumb renders 13px outside the track                                                                                                                                                                                      | easyquran (likely why it has a pill SettingSwitch)                                                                          | I18N_PLAN Phase 4: give the RTL rule the same group variant (listed in 6.6)                                                                    |
| 12  | P1  | PasswordInput                                         | sv        | D       | `password-input.svelte:26` `` `pr-12 ${authFieldClass}` ``: tailwind-merge keeps the later `px-3`, so text runs 24px under the eye button                                                                                                                                                                            | every auth page                                                                                                             | `cn(authFieldClass, "pe-12")` and `end-1`                                                                                                      |
| 13  | P1  | Container widths                                      | both      | F       | Container default is `max-w-5xl` (`container.svelte:22`, `container.astro:6`); NavBar and SiteFooter declare `size` and ignore it (`size: _size`); `max-w-[82rem]` hard-coded in 4 places; AppPage uses `max-w-6xl`                                                                                                  | easyquran `/downloads`; the astro-app's own `/kit` pages misalign at 1600px                                                 | `recipes.container` token; honour `size` ([decision 1](#10-decisions-needed))                                                                  |
| 14  | P1  | No `...rest`, no inner data-slots                     | mostly sv | C, F    | About 55 pieces (list in 6.6); Checks takes no `class`                                                                                                                                                                                                                                                               | no `id` anchors, `dir`, `lang` or `aria-*` on these roots                                                                   | Sweep, then enforce in `check:parity`                                                                                                          |
| 15  | P1  | brand-check coverage                                  | check     | G       | easyquran scopes are hand-listed (`eq/brand.config.ts:9-46`): ui/select, tooltip, dropdown-menu, checkbox, sidebar and `/settings` are out (82 hidden errors). `controls` matches raw tags only (`packages/brand-check/src/rules/controls.ts:5`), so the pre-fix select-trigger gave 0 findings                      | easyquran                                                                                                                   | Scope whole dirs; `kit-shadow` and `sources` rules; widen `controls`                                                                           |
| 16  | P1  | Kit ui vs consumer rules                              | both      | G, F    | The kit's `brand.config.ts:41-46,79,98` exempts `ui/**` and starwind. Under easyquran's profile: 67 banned zoom/slide classes across 15 kit ui dirs, plus ConsentBanner's `motion-safe:slide-in-from-bottom-2` (`:78`)                                                                                               | consumers copying kit markup get flagged                                                                                    | One overlay-motion policy ([decision 2](#10-decisions-needed))                                                                                 |
| 17  | P1  | Registry install                                      | sv        | G       | Items are `registry:lib` targets; the `utils` item writes `utils.ts`                                                                                                                                                                                                                                                 | would overwrite `eq/src/lib/utils.ts` and add a second ui dir                                                               | `registry:ui` items and a namespaced `brand-utils.ts`                                                                                          |
| 18  | P1  | Kit `cn`                                              | sv        | G       | `sv/utils.ts:2,5` tailwind-merge knows only the kit's text roles: `cn("text-muted-foreground", "text-h2")` returns `"text-h2"`                                                                                                                                                                                       | easyquran's own type ramp                                                                                                   | Derive sizes from theme tokens, or `setBrandCn()`                                                                                              |
| 19  | P1  | NavBar twins                                          | both      | A, D, F | Svelte collapses at md (`nav-bar.svelte:146,186`), Astro at lg; the 768px story overflows 17px; Svelte has only an `extra` snippet and no rest; the announcement strip is fused with its own storage key (`:51,93-107`)                                                                                              | easyquran, hmziq.rs                                                                                                         | lg in both; start/end/menu snippets; announcement built on Banner                                                                              |
| 20  | P1  | Button variant names                                  | both      | F       | Svelte `default` is orange (`sv/ui/button/button.svelte:12`); Starwind `default` is foreground and `primary` is orange (`as/starwind/button/variants.ts:17-18,45`); PricingCard twins pass different names                                                                                                           | anyone porting between kits                                                                                                 | Align the names (**Breaking**, [decision 5](#10-decisions-needed))                                                                             |
| 21  | P1  | Link-only or fixed app actions                        | sv        | B, E    | NoResults always renders a `clearHref` button (`no-results.svelte:28-31`); FilterChip `removeHref` required and Apply is `type="submit"`; SortMenu and TablePagination are href-only; FormActions allows no extra actions (`:58-61`); ErrorState reloads the page on `online` (`:101-117`)                           | client-state apps (easyquran `/search`, Appearance footer)                                                                  | `on*` callbacks, `actions` snippets, reload opt-in                                                                                             |
| 22  | P1  | Global hotkeys                                        | both      | E       | CommandPalette binds ⌘K on window (`command-palette.svelte:67-77`); DocsSearch binds the same key (`docs-search.svelte:21`); CollectionToolbar binds `/` (`collection-toolbar.svelte:65-74`); none can be turned off                                                                                                 | apps with their own shortcuts                                                                                               | `hotkey={false}`                                                                                                                               |
| 23  | P1  | Art footers                                           | both      | A, B, C | Six footers copy-paste the brand block (`dot-footer.svelte:35` and others), always render FooterFamily, have no legal-after slot and no rest; VoxelFooter `socials` isn't in its type (`core/props/sections.ts:139`)                                                                                                 | hmziq.rs, any site with Privacy/Terms                                                                                       | FooterShell                                                                                                                                    |
| 24  | P1  | Accent title split                                    | both      | B       | `pricing-page.svelte:25`, `about-essay.svelte:22`: `title.slice(0, title.indexOf(accent))` plus the accent drops everything after it                                                                                                                                                                                 | any consumer                                                                                                                | Shared lead/hit/tail split                                                                                                                     |
| 25  | P1  | PostHeader `back`                                     | both      | F       | Destructured as `_back` and never rendered (`post-header.svelte:32`, `post-header.astro:35`); the boilerplate passes it                                                                                                                                                                                              | blog, boilerplate                                                                                                           | Render a BackLink                                                                                                                              |
| 26  | P1  | `slug()`                                              | both      | D, E    | `core/scroll-spy.ts:23-27` strips everything outside `a-z0-9`: Arabic headings become `""` and LegalSection ids collide as `l-`                                                                                                                                                                                      | easyquran (gets by passing ids)                                                                                             | Unicode slug (**Breaking** for non-ASCII anchors)                                                                                              |
| 27  | P1  | RichText links                                        | both      | B       | `rich-text.svelte:8` opens every non-`#` link in a new tab                                                                                                                                                                                                                                                           | easyquran `/about` `[cta](/contact)`                                                                                        | `site.isExternal(href)`                                                                                                                        |
| 28  | P1  | SiteHead canonical                                    | sv        | E, F    | `site-head.svelte:19` defaults `pathname = "/"` and SiteLayout doesn't forward the path (`site-layout.svelte:60`): canonical and og:url are the origin on every page                                                                                                                                                 | every SvelteKit site                                                                                                        | Default to `page.url.pathname`; canonical policy is I18N_PLAN decision 8                                                                       |
| 29  | P1  | PostArticle, FaqPage, CommentThread, NotificationList | both      | A, B, F | PostArticle always renders ShareBar, Byline and BackLink, and Svelte lacks `related`; FaqPage's GitHub icon is always on in Svelte and conditional in Astro; CommentThread's composer is fused; NotificationList always shows "Mark all as read" and links rows to `href ?? "#"`                                     | blog, easyquran                                                                                                             | CtaPanel, ListRow, CommentList and CommentComposer                                                                                             |
| 30  | P1  | ContactPage, AboutPage, FaqDocument                   | both      | F, G    | Not in `pieces.json`: no stories, gallery anchors, parity or markup checks                                                                                                                                                                                                                                           | easyquran and blog use all three                                                                                            | Roster entries and fixtures                                                                                                                    |
| 31  | P1  | LegalDocument API                                     | both      | B       | `id` required (`core/legal-page.ts:31`; consumers pass `""`); a note replaces the date (`legal-document.svelte:46`); Latin numbering only; no contents below lg                                                                                                                                                      | easyquran patches all of these                                                                                              | Optional id, date and note together, numbers through I18N_PLAN's `formatNumber`                                                                |
| 32  | P1  | CommandPalette `href`                                 | sv        | F       | Svelte redefines PaletteItem without `href` (`command-palette.svelte:4-17`); Astro navigates on it                                                                                                                                                                                                                   | same data works in Astro only                                                                                               | Use the core type                                                                                                                              |

**P2:**

- SurfaceBento places tiles by index: 3 surfaces leave a 299×386px hole and a 5th is dropped (`surface-bento.svelte:32-37`).
- PricingPage requires both `compare` and `faq`, and 2 tiers leave the third column empty.
- Svelte `{#each}` blocks keyed by display text throw `each_key_duplicate` on duplicate labels.
- At 320px: Segmented spills outside its border, TerminalWindow's icon collapses to 2px, StatCard's value overflows its card.
- Alert variants and role differ between the kits.
- Solana, shiki and vaul are hard dependencies, so easyquran installs Solana to use `Tag`.
- NewsletterBand uses a fixed heading id.
- Callback naming drifts (`onsave`, `onPick`, `onValueChange`), and nothing declares which Astro DOM event pairs with which Svelte callback.

## 6. Detailed findings

### 6.1 Consumer integration (G)

#### G1. Tailwind sourcing for the npm Svelte kit (P0)

- `sv/styles/kit.css:1-3` holds only `@import "tailwindcss"; @import "tw-animate-css"; @import "shadcn-svelte/tailwind.css"` and no `@source`.
- brand-svelte `package.json:52-57` exports only `.` and `./styles/kit.css`.
- The kit's documented setups don't apply to npm consumers:
  - the boilerplate uses `@source "../../../packages/brand-svelte/src"` (`boilerplates/svelte-app/src/app.css:6`);
  - the generator vendors the kit into `src/lib/brand` and rewrites that to `@source "./lib/brand"` (`scripts/generator/new-project.ts:243`);
  - the brand-svelte README has no npm install section.
- Easyquran was left to hand-list files in `eq/src/routes/layout.css:5-12`; that list has changed in 5 commits.
- **Measured** by compiling easyquran's real `layout.css` with its own `@tailwindcss/node` and oxide scanner: of 69 kit files reachable from its 16 kit imports, 18 are unsourced.
  - ContactPage → CopyButton (`copy-button.svelte:7` imports Tooltip) → `tooltip-content.svelte:40` loses 7 classes: `translate-y-[calc(-50%_-_2px)]`, `rounded-[20%]` and every `data-[side=*]` arrow offset.
  - `ui/input` loses `file:h-7 file:text-sm`.
  - Adopting more pieces would silently lose more: kit Switch 17 classes (thumb translate, sizes), select-item 8, dialog 1, alert-dialog 1.
- The Astro kit already solves this: `as/styles/sources.css` (`@source "../"; @source "../../../brand-core/src";`), an integration that writes per-file `@source` lines (`packages/brand-astro/integration/import-graph.ts:452`) and a `missingSources` warning (`integration/sources.ts`). The Svelte kit has neither.

**Trade-offs, measured:**

- Tailwind v4 resolves `@source` inside an imported package stylesheet relative to that file. Explicit `@source` into `node_modules` is scanned; only auto-detection skips node_modules and gitignored paths.
- Scanning all of `dist` plus core `src` grows easyquran's CSS from 323,380 B (40,662 B gzip) to 430,148 B (52,584 B gzip): +33% raw, +11.9 KB gzip. An import-graph list adds almost nothing.
- svelte-package copies CSS verbatim, and publint accepts CSS subpath exports.
- `../../../brand-core/src` resolves from `dist` in both hoisted and bun-isolated layouts, but not from registry-vendored copies, so core sourcing belongs in brand-core (`recipes`, `tones`, `site`, `social`, `code-theme`: the integration's `CORE_CLASS_MODULES`).
- Keep `kit.css` as it is: it doubles as the shadcn-svelte CLI target and re-imports tailwindcss, so a separate `sources.css` is safer.

**Fix:** ship `@hmziqrs/brand-svelte/styles/sources.css` (`@source "../";` plus `@import "@hmziqrs/brand-core/sources.css"`) now. Later, port Astro's import graph into the brand Vite plugin that I18N_PLAN Phase 1 builds (section 3.3: it sets the Paraglide alias and pins `outputStructure`), so it also writes only the files the app imports and warns about missing ones. One plugin, not two.

#### G2. Undocumented CSS variant dependency (P0)

- Kit ui files use `data-checked:` and `data-open:` (`sv/ui/switch/switch.svelte:22,30`). These only match bits-ui markup through the custom variants in `shadcn-svelte/tailwind.css`, which map them to `[data-state="checked"]`. bits-ui 2.18.1 emits only `data-state`.
- Easyquran doesn't import that file, so `data-checked:bg-primary` compiles to `[data-checked]` and never matches.
- **Rendered** with easyquran's compiled CSS: its Checkbox (used in ShareDialog, BookmarkRow, SaveToSheet) is transparent when checked.
- The kit docs show the wrong import, `@import "shadcn/tailwind.css"` (`sv/docs/introduction.svelte:7`).

**Fix:** ship the variants in `styles/variants.css`, import it from `sources.css`, and correct the docs.

#### G3. `ui/*` primitives can't be imported from the npm kit (P0)

- `sv/index.ts` exports no `ui/*`. `dist/ui/*` is in the tarball but not in the exports map; `import.meta.resolve("@hmziqrs/brand-svelte/ui/button/index.js")` fails even with `--conditions=svelte`.
- Easyquran therefore keeps 22 local ui dirs: accordion, alert-dialog, badge, button, card, checkbox, command, dialog, dropdown-menu, empty, input, label, popover, select, separator, sheet, sidebar, skeleton, sonner, tabs, textarea, tooltip, plus an `icon-button` the kit doesn't have. Every one differs from the kit (3 to 218 changed lines). Example: select-trigger was `rounded-pill … bg-surface` with zoom/slide animations until f6db00d8.
- The Astro kit exports `"./*": "./src/*"`; the blog imports `#brand/…` directly and keeps no local copies.
- Nothing else blocks the export: dist imports are already relative (no `$brand` alias), and bits-ui dedupes to one instance in easyquran.
- After I18N_PLAN Phase 3, ui files with text import brand messages through the project's Paraglide alias (I18N_PLAN 3.3). Consumers of `./ui/*` then need the brand Vite plugin, as every brand component does. I18N_PLAN Phase 0 checks that this import resolves from `node_modules`.

**Fix:** add `"./ui/*": { "types": "./dist/ui/*/index.d.ts", "svelte": "./dist/ui/*/index.js" }`. Export a branded Toaster and `notify()` too (ConfirmAction imports svelte-sonner directly at `sv/blocks/app/actions/confirm-action.svelte:7,77`; the boilerplate only works because of its `$brand/ui/sonner` alias). Add IconButton to the kit.

#### G4. Local copies already hold fixes the kit lacks (P1)

- Kit `sv/ui/select/select-item.svelte:22,29` uses physical `py-2 pr-8 pl-2` and `absolute right-2`; easyquran's copy uses `pe-8 ps-2.5` and `end-2`.
- Easyquran's tooltip disables itself on `(hover: none)`.
- Easyquran removed the zoom/slide animations.

**Fix:** upstream these before telling consumers to import the kit's versions.

#### G5. Registry install path breaks an existing app (P1)

- Registry items are `registry:lib` with `target` paths under the `lib` alias (`ui/select/…` for `ui-select`, `utils.ts` for `utils`; `packages/brand-svelte/registry.json`).
- In easyquran `lib` is `#lib`, so `shadcn-svelte add` would drop ui into `src/lib/ui` (beside `src/lib/components/ui`), and `local:utils` would overwrite `src/lib/utils.ts` (formatBytes, externalLinkAttrs, its tailwind-merge config).

**Fix:** make ui items `registry:ui` and ship the utils item as a namespaced file (`brand-utils.ts`).

#### G6. brand-check can't see consumer drift (P1)

- Scopes are hand-listed paths: `eq/brand.config.ts:9-46` lists 37. `ui/select`, `ui/tooltip`, `ui/dropdown-menu`, `ui/checkbox`, `ui/sidebar` and `src/routes/(application)/settings` are out of scope.
- Scoping those dirs found 82 errors that are invisible today: select 12, tooltip 14 (7 banned zoom/slide), dropdown 19, sidebar 15, alert-dialog 7. The blog scopes `apps/web/src` whole and doesn't have this gap.
- The `controls` rule checks raw tags only: `/<(?:button|input|select|textarea|Button|IconButton|Input)\b[^>]*>/` (`packages/brand-check/src/rules/controls.ts:5`). Running the pre-f6db00d8 select-trigger (`rounded-pill`) through brand-check gave 0 `controls` findings; `bg-surface` and zoom/slide were caught only by easyquran's own ban list.
- No rule notices a local copy of a kit primitive.
- In easyquran's current "migrated" scope, `hmziq-brand check` exits 0 with 0 findings.

**Fix:**

- Scope whole directories in consumer configs.
- New `kit-shadow` rule: match local `ui/<name>/<file>` against the installed kit's `dist/ui` (or the registry index) and report "import from the kit" or the class differences.
- New `sources` rule: check that transitive kit imports are covered by the stylesheet's `@source` globs.
- Widen `controls` to `*.Trigger` and `*Primitive.*` tags, and to `cn("…")` strings in files with `data-slot="*-trigger"`.

#### G7. The kit's own ui fails the rules a consumer enforces (P1)

- The kit's `brand.config.ts:41-46,79,98` exempts `packages/brand-svelte/src/lib/ui/**` and starwind.
- Running easyquran's `hmziq` profile and ban list over the kit: 67 banned classes across 15 kit ui dirs (zoom-in/out-95 in dialog, popover, menus and tooltip; `slide-in-from-*-2`), including ConsentBanner's `motion-safe:slide-in-from-bottom-2` (`sv/components/consent-banner.svelte:78`). Also 38 scale-name hits (`rounded-md`, `shadow-xs`) and `bg-black` overlays.
- Astro `starwind/{tooltip,dropdown,combobox,alert-dialog}/variants.ts` have the same zoom/slide classes.
- The README allows overlays to "fade and slide in", which contradicts easyquran's ban.

**Fix:** pick one overlay-motion policy ([decision 2](#10-decisions-needed)), encode it in the profile instead of per-consumer bans, and stop exempting shipped ui.

#### G8. The kit's `cn` drops colours next to consumer text roles (P1)

- `sv/utils.ts:2,5` `createCn({ extend: { theme: { text: [...typeSizes] } } })` knows only the kit roles (display, title, headline, section, figure, lede, body, code).
- Measured: `cn("text-muted-foreground", "text-h2")` returns `"text-h2"` (colour dropped); `cn("text-sm text-muted-foreground", "text-caption")` returns `"text-sm text-caption"` (colour dropped, two sizes kept).
- Easyquran's ramp is h1 to h3, caption, micro, body-l, body-xl and display-xl.

**Fix:** derive the size list from the theme's `--text-*` tokens, or make `cn` configurable (`setBrandCn()`).

#### G9. Kit strings can't be translated per locale (P1, root cause of finding 5)

- `sv/site.ts:4-16` keeps a module-level `let current`, uses no Svelte context, and is shared by every SSR request.
- Easyquran calls `setBrandSite(BRAND_SITE)` once (`eq/src/routes/+layout.svelte:43`) with no strings, so its `/ar` pages render English kit copy. Translating per request would race once renders interleave.
- Many strings sit outside KitStrings entirely (6.6).

**Fix:** owned by I18N_PLAN. Brand text becomes Paraglide messages compiled into each project (I18N_PLAN 3.1, 3.2), called at render time (3.3) and overridden per instance through `labels` (3.5). `setBrandSite` carries no text and no locale lives in module state (sections 7 and 11), so the singleton keeps only site config, which is the same for every request. This plan adds no strings context and no KitStrings namespaces.

#### G10. Heavy hard dependencies (P2)

brand-svelte `package.json:72-86` lists `@solana/web3.js`, `@solana/spl-token`, `buffer`, `vaul-svelte`, `paneforge`, `embla-carousel-svelte`, `shiki`, `mode-watcher` and `svelte-sonner` as `dependencies`. Core already marks Solana and three as optional peers. Easyquran installs Solana to use `Tag`.

**Fix:** make them optional peers, or move CryptoDonate and similar pieces to subpath entries. **Decided:** Solana, `buffer`, `uqr`, `three`, `vaul-svelte`, `paneforge` and `embla-carousel-svelte` are optional peers, and the barrel builds without them (the packed fixture proves it). `shiki` stays a dependency because `CodeBlock` highlights synchronously during SSR from fine-grained `shiki/core` imports; `svelte-sonner` and `mode-watcher` stay because `Toaster` is in the barrel and both are small.

#### G11. hmziq.rs uses no kit (P2)

hmziq.rs is React and TanStack. Its `package.json` has no `@hmziqrs/*` dependency and `src/styles.css` is `@import 'tailwindcss'; @source './'`. At minimum, document the brand-core `theme.css` path for it.

### 6.2 Brand group

#### ConsentBanner

- **Fused content (P0, A/B).** `<IconTile><Cookie class="lucide size-5"/></IconTile>` can't be changed or removed (`sv/components/consent-banner.svelte:86`, `as/components/consent-banner.astro:62`). The lede `<p>` always renders (`:89` / `:65`). The policy link text `{t.policy}` has no prop (`:92` / `:67`). The essential row's `t.essential`, `t.essentialNote` and `t.essentialLabel` have no props (`:102-105` / `:77-80`). Defaults for `kinds`, `title` and `lede` come from `brandStrings().consent` / `site.strings.consent` (`:12-18` / `:18-23`). `labels` only covers decline, accept, choose, save and back. I18N_PLAN moves these defaults to `kit` pack messages.
- **Fused behaviour (P0, B/E).** Decline (`save([])`, which writes `{analytics: false}`) and Accept always render (`:119-121` / `:95-97`); the only way to get a single "Got it" button is hiding Decline with CSS. Visibility is gated only by `readConsent(storageKey) === null` (`:44` / `:122`). Every banner listens on window for `consent:change` and `storage` (`:55-56` / `:153-154`). There is no `open` prop and no reopen API, so a "Cookie settings" link can't bring it back.
- **Twin drift and escape hatches (P1, C/F).** The Svelte twin doesn't spread `...rest` (`:14-25`) and declares `onsave` locally, outside `ConsentBannerProps`. Astro spreads `...rest` after `data-slot` and `hidden` (`:58`), so a consumer can override both. Astro has no save callback; consumers rely on the window event. Astro compares the literal `key ?? "consent"` (`:149`) instead of `CONSENT_KEY`. Astro exports `ConsentKind` and `ConsentLabels` types; Svelte exports neither. Only the root has a `data-slot`; inner parts carry `data-consent-panel`, `-actions` and `-save` with no slot and no class props.
- **Layout (P1, D).** The text block (`flex items-start gap-3`, svelte `:85` / astro `:61`) has no `min-w-0 flex-1` and the lede doesn't wrap; actions are `flex shrink-0` (`:119` / `:95`). Rendered: bar at 768px with a URL in the lede, the actions end at x=909 (viewport 768); with an unbroken word at 1024px the buttons sit at x=1353 to 1571, fully off-screen. Card at 320px: scrollWidth 675 inside clientWidth 280.
- **Positioning can't be overridden (P1, C/D).** The floating card's classes are `fixed inset-x-4 bottom-4 w-auto sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-full` (`:80`). The kit's own "Card" story passes `class="absolute bottom-6 left-6"`, but tailwind-merge keeps `sm:inset-x-auto sm:right-6`, so at 640px and wider the card still renders on the right. In RTL it stays on the physical right (rendered at 1024px: left 616, right 1000).
- **Bar width.** The bar's inner wrapper hard-codes `mx-auto max-w-[82rem]` inside an outer `px-6`, so its content sits 24px wider than the nav content (`:84`).

#### Notice

- **No actions (P1, B/C).** No action or dismiss slot. Svelte `ui/alert` has `alert-action.svelte:16` (`absolute top-2.5 right-3`), but Notice (`sv/components/notice.svelte:10-22`) exposes no snippet for it. `as/components/notice.astro:28` reserves `has-data-[slot=alert-action]:pr-16`, but starwind alert has no AlertAction and Notice has no slot for one. The root's data-slot is "alert", not "notice". Easyquran's essential-analytics notice is the natural fit here.
- **Layout (P1, D).** `sv/ui/alert/alert.svelte:5` and `notice.astro:28` use `has-[>svg]:grid-cols-[auto_1fr]` and `text-left`. Rendered at 320px: the alert is 256px wide but its content's scrollWidth is 647, so title and description run outside the border. In RTL the computed `text-align` is `left`.
- **Title leading (P2, D).** The title is `leading-none` (`notice.svelte:36`), and FormActions, ConfirmAction and the auth forms pass full sentences as the title: a 4-line title renders 14px on 14px.

#### NavBar

- **Breakpoint drift (P1, D/F).** Svelte collapses at md (`sv/components/nav-bar.svelte:146` `hidden md:flex`, `:186` `md:hidden`, `:178` `md:ml-0`); Astro at lg (`as/components/nav-bar-menu.astro:26` `lg:flex`, `nav-bar-actions.astro:32,45`). Rendered with the story's own content at 768px: the row is 769px wide in 736, the ThemeToggle is clipped at x=749 to 785, and the page overflows 17px.
- **RTL (P1, D).** `ml-auto`/`mr-auto` for `align` (svelte `:237,258`; astro `:82,126`); actions `ml-auto` (svelte `:178`; `nav-bar-actions.astro:32`); the floating bar `pr-2 pl-6`; the announcement `pr-16` and `absolute right-6` (svelte `:131,137`; `nav-bar-announcement.astro:21,27`). Rendered at 1280px in RTL with `align="end"`: the links sit next to the brand (x=762 to 1051) instead of next to the actions (x=40 to 283). The step 7 NavBar rework writes these as logical classes.
- **Slots (P1, C/F).** Svelte has only an `extra` snippet and no `...rest` (`:38-58`); Astro has `start`, `end`, `extra` and `menu` slots and spreads `...rest` (`:66-68,81,86-87`). The announcement strip is fused in: copper poster plus a localStorage key `${config.id}-announce-dismissed` (svelte `:51,93-107`). Astro's `nav-bar-announcement.astro` isn't exported.
- **Width (P1, F).** `core/props/components.ts:456,473` declare `size` on NavBar and SiteFooter, but all four twins destructure it as `_size` and ignore it (`nav-bar.svelte:49`, `nav-bar.astro:39`, `site-footer.svelte:49`, `site-footer.astro:41`). They always use `Container size="wide"` (82rem). `max-w-[82rem]` is also hard-coded in the phone menu (svelte `:198`, where `variant === "floating" ? "px-6" : "px-6"` is a no-op; `nav-bar-actions.astro:57`).

#### CommandPalette

- **Hotkey (P1, E).** ⌘/Ctrl+K is always bound on window with no opt-out (svelte `:67-77,96`; astro `:437,502`). Its hard-coded copy is in 6.6.
- **`href` drift (P1, F).** `core/data.ts:324,335` give items and actions `href`. Svelte redefines PaletteItem without `href` (`command-palette.svelte:4-17`); Astro calls `location.assign(href)` (`:408-412`). The same data navigates in Astro and does nothing in Svelte. `class` lands on the inner Glass in both.
- **Layout (P1, D).** The footer's `<span class="flex min-w-0 items-center gap-2">` (svelte `:143`) doesn't clip. Rendered at 320px: the span is squeezed to 33px and "freeoxide" draws under the Open button; title and subtitle truncate equally, leaving "D…" and "Bl…".

#### Other brand pieces

- **NotificationList (P1, B/D).** "Mark all as read" always renders, even without `onread` (svelte `:32`, astro `:25`). Rows always render `<a href={n.href ?? "#"}>` (svelte `:39`, astro `:37`), so items without a link jump to `#`. Rendered at 320px: a URL in a title runs under the timestamp column (row scrollWidth 666 in 288).
- **CommentThread (P1, A/B/F).** The composer form is fused in (svelte `:48-54`, astro `:58-65`), so a read-only thread isn't possible. Astro exposes the internal `comment`/`nested` props on its public Props (`:10`).
- **TerminalWindow (P1, D).** The header svg (`[&>svg]:size-4`, svelte `:24`, astro `:12`) isn't `shrink-0`. Rendered at 320px with a long title and 3 actions, the icon collapses to 2px.
- **Segmented (P1, D/F).** `inline-flex h-9 … flex-wrap` (svelte `:19`, astro `:11`). Rendered at 320px: 6 options wrap to 3 rows (scrollHeight 90 in 34), so buttons spill outside the border. Svelte requires `onValueChange` and doesn't spread rest; Astro dispatches a `segmented-change` event instead.
- **FileDrop (P1, B).** The CloudUpload icon is fixed, and the Svelte twin has no `...rest`. Its copy and KB/MB units are in 6.6.
- **CatalogCard (P1, D).** The row tag `<Tag class="min-w-0 truncate">` (svelte `:48`) can't shrink, because Tag's base is `shrink-0 whitespace-nowrap` (`tag.svelte:18`). The title has no `break-words`. Rendered at 320px: the tag ends at x=362, past the card edge at 280; an unbroken title overflows the page by 1575px.
- **Svelte each keys (P2, D).** Lists keyed by display text: ExperienceRail `(r.org)`, FooterColumns `(col.title)` and `(l.label)`, NavBar `(link.label)`, PersonCard `(l.label)`, StepCards `(s.word)`, FlowSteps `(s.name)`, PictureGrid `(p.title)`, CatalogCard `(row.label)`, CommandPalette `(group.heading)` and `(action.label)`. A duplicate (two roles at one company) throws `each_key_duplicate` in dev. The Astro twins are unaffected.
- **Callback and rest drift (P2, F).** Svelte-only props outside the shared types: ThemeToggle `toLight`/`toDark`/`onchange`, `onCopied`, and `onsave`/`onpost`/`onread`/`onpick`/`onPick`/`onValueChange` with mixed casing. Astro uses DOM events instead. Svelte has no `...rest` where Astro does on CommandPalette, Segmented, FileDrop, CommentThread, NotificationList, PersonCard, LineTabs, MaterialCard, PictureCard, PictureGrid, FooterColumns, FooterFamily, Bento and CryptoDonate.
- **SiteFooter slots (P2, F).** Astro has `intro`, `end`, `legal`, `legal-after` and `stage` (astro `:83`); Svelte has only `stage` and `legalAfter` (svelte `:23-24`).
- **Unreachable pieces (P2, G).** LiveBentoCard and MaterialText are in neither kit's index.

### 6.3 Site group

- **Pricing tiers share one CTA (P0, B/A).** `core/data.ts:92-106`: `PricingTier` has no `href` or action. `pricing-page.svelte:46` and `pricing-compare.svelte:74` pass one `{href}` to every tier's CTA (`<ButtonLink {href} …>{tier.cta}`). `about-essay.svelte:56,70` reuses one `href` for every stack card and the "work" button. Any app with Free and Pro plans is blocked.
- **Hero overflow (P1, D/C).** `hero.svelte:49` / `hero.astro:32` `"flex max-w-xl flex-col gap-6"` has no `min-w-0`, and the type recipes `display` and `lede` (`core/recipes.ts:2,8`) have no `[overflow-wrap:anywhere]`. Rendered: one URL in the lede at 320px makes the column 576px wide; the page overflows 479px (Svelte) and 504px (Astro), and the buttons and notes go off-screen. At 800px the title and lede run over the rings. The same mechanism affects SectionHead, StatusPanel, PageIntro and the footers. Fix: `min-w-0` on the column, `[overflow-wrap:anywhere]` in `type.display/title/headline/lede`, and a `data-slot="hero-copy"`.
- **SectionHead split layout (P1, D).** `section-head.svelte:60` `"flex min-w-0 … lg:items-end lg:justify-self-end"` plus a `max-w-[46ch]` lede. A justify-self item sizes to fit-content, so `min-w-0` does nothing. Rendered at 1025px: a URL in the lede pushes the right column 90×62px over the title column and past the viewport; the page overflows 479px at 320. Fix: `lg:justify-self-stretch` with `items-end` on the inner content, and overflow-wrap on the lede.
- **StatusPanel (P1, D/C/F).** `status-panel.svelte:25` `"mx-auto flex w-full max-w-md flex-col items-center …"`, no rest spread in Svelte, no data-slot on title, lede or actions. Rendered at 320px with a long word: `items-center` centres the overflow, so the text runs to x=−147 (clipped, unreachable) and the page overflows 308px.
- **Container width (P1, F).** `container.svelte:22` and `container.astro:6` default to `max-w-5xl`. Every kit block passes `size="wide"` (82rem), as do NavBar (`nav-bar.svelte:244`), SiteFooter and the footers. 82rem is also hand-rolled in `nav-bar.svelte:198`, `consent-banner.svelte:84`, `post-header.svelte:126` and `crypto-donate.svelte:177`. LivePages uses `Container class="max-w-6xl"` and AppPage `max-w-6xl px-4 md:px-8`. Rendered at 1600px on the astro-app `/kit/pricing` page: nav, sections and footer sit at x=144 to 1456, but the default-Container PageIntro sits at 288 to 1312. The boilerplate's own `/kit` pages are misaligned (12 bare `<Container>` uses). Easyquran's `/downloads` hit the same thing.
- **Svelte SiteHead and SiteLayout canonical (P1, E/F).** `site-head.svelte:19` defaults `pathname = "/"` (Astro uses `Astro.url.pathname`), and `site-layout.svelte:60` `<SiteHead {...head} />` doesn't forward `path`. `headTags` (`core/head.ts:232,252`) then emits canonical and og:url as origin + `/`. The boilerplate works around it by hand-typing `url="https://example.com/pricing"` on every route. The fix only forwards the path; canonical and hreflang policy stay with I18N_PLAN (decision 8, Phase 8).
- **Six art footers (P1, A/B/C).** MaterialFooter, DotFooter, GlyphFooter, HeatFooter, VoxelFooter and HatchFooter each copy-paste the brand block (`<a {href} class="inline-flex items-baseline gap-2 self-start…"><Wordmark/>`, e.g. `dot-footer.svelte:35`), always render `<FooterFamily {site} …>` (no `family` prop, unlike SiteFooter), and have a legal row (`{legal}{credit}`) with no `legalAfter` or end slot and no rest spread. VoxelFooter's `socials` exists only locally in both twins, not in `VoxelFooterProps` (`core/props/sections.ts:139`).
- **Accent title split (P1, B).** `pricing-page.svelte:25` / `.astro:18` and `about-essay.svelte:22` use `title.slice(0, title.indexOf(accent))` plus the accent, so everything after the accent is dropped: "Simple pricing for growing teams" with accent "pricing" renders "Simple pricing". A missing accent renders "Pricin" plus the accent. All story data puts the accent at the end, which hides it.
- **Hero scrim in RTL (P1, D).** `brand-hero.svelte:44` and `product-hero.svelte:42` use `bg-[linear-gradient(to_right,…background_78%…)]`. Rendered at 1280px in RTL: the scrim darkens the empty left side while the Arabic title (x=594 to 1256) sits unprotected over the bright scene. Fix: `rtl:bg-[linear-gradient(to_left,…)]` or a logical mask. HeroShell (step 7) builds the logical scrim, so this one stays with this plan.
- **SurfaceBento (P1, B/D).** `surface-bento.svelte:32-37` uses an index-based `place[]` array plus `surfaces.slice(0, 2)` and `slice(2, 4)`. Rendered at 1280px with 3 surfaces: a 299×386px hole at column 3, row 2. A 5th surface is silently dropped.
- **Missing rest spread (P1, C/F).** 22 site and section composites spread nothing onto the root in either kit: PricingPage, PricingCard, PricingCompare, FaqSection, ContactDirect, AboutEssay, CvPage, GlassBand, ProductHero, BrandHero, PersonalHero, StepsSection, PictureSection, ProjectsSection, CatalogSection, SurfaceBento, BookSteps, CommitmentCards and all six art footers. So `id`, `aria-*` and `data-*` can't reach the root (no `id="work"` anchor on ProjectsSection). Svelte only, where the Astro twin does spread: PageIntro (`:8-21`), StatusPanel, AccentTitle (`:5-10`), SectionHead (`:10-25`), NewsletterBand.
- **ButtonLink variant drift (P1, F).** Svelte `button.svelte:12` `default` is `bg-primary` (orange). Starwind `variants.ts:17-18` `default` is `bg-foreground`, `primary` is orange, and `primary` is the default (`:45`). `pricing-card.svelte:33` uses `"default"` while `pricing-card.astro:33` uses `"primary"`. `ButtonLinkProps` is only `{ href }`.
- **PricingPage composite (P1, A/B).** `pricing-page.svelte:28-58` hard-wires DotField, h1, Segmented, cards, PricingCompare and FaqSection. `compare` and `faq` are required, and there's no actions or after slot. Rendered at 1280px with 2 tiers: the cards fill x=24 to 840 of 1256, leaving the third column empty.
- **Twin slot drift (P2, F).** StepsSection: `demo` and children exist only in Svelte. PictureSection and ProjectsSection: children only in Svelte. CatalogSection: `onpick`, bindable `picked` and children only in Svelte. PageIntro: `actions` slot only in Astro (`page-intro.astro:13,20`). SiteLayout: `footer`, `legal` and `head` slots plus a local `theme` prop only in Astro (`site-layout.astro:18-20`). ContactDirect facts grid: `mt-6` only in Svelte. VoxelFooter CTA title: `text-title` in Svelte vs `type.band` in Astro.
- **Section vs section blocks (P2, A/F).** `section.svelte:46` has no padding unless banded, while Steps, Picture, Projects, SurfaceBento and Catalog bake in `"py-24 sm:py-32"` and re-implement Section, Container and SectionHead. `catalog-section.svelte:40` has its own `<h2>` (no id, no `aria-labelledby`). The boilerplate home is forced to `rhythm="flush"`.
- **Hero content (P2, B/C).** ProductHero has no `heading` snippet (BrandHero does), and `lede` is a required plain `<p>` (`product-hero.svelte:56`), so it can't contain links. Text column and actions have no data-slot. GlassBand hard-codes `<h3>` and `max-w-[560px]` (`glass-band.svelte:45-46`). PersonalHero requires `role` and `line`. All heroes render correctly with zero, one or custom actions.
- **Footer overflow (P2, D).** `dot-footer.svelte:39` `max-w-[36ch]` tagline in a grid column without `min-w-0`. Rendered at 320px: a URL tagline pushes FooterColumns to x=407 (page overflow 393px); the legal span measured 603px wide.
- **NewsletterBand (P2, E).** `newsletter-band.svelte:15` uses a fixed `headId = "newsletter-band-title"` (duplicate ids if used twice). `showForm = form && Boolean(newsletter)` quietly renders nothing without `site.newsletter`.
- **FaqSection (P2, B).** `faq-section.svelte:17` `<p class="text-sm…">{item.a}</p>` is plain text only, with no item snippet.

### 6.4 Content group

- **Built-in labels in LegalDocument, ContactPage and ContactChannels (P0, E).** `legal-document.svelte:38` reads `site.strings.legal`, and ContactPage and ContactChannels hard-code "Open", "Copy", "Elsewhere" and "(opens in a new tab)". All of it stays English under `dir="rtl"` (rendered at 1280px). I18N_PLAN Phase 3 owns this; step 7 moves these strings when it rebuilds ContactPage and ContactChannels on ChannelCard and fixes LegalDocument.
- **DocsPager (P1, D).** A long title has scrollWidth 641 in a 288px box and spills into the other card. Its labels, `text-right` and arrows are in 6.6.
- **RichText links always open a new tab (P1, B/E).** `rich-text.svelte:8` / `rich-text.astro:14`: `target={s.href?.startsWith('#') ? undefined : '_blank'}`. `rich-blocks.svelte:39` definition links are always `_blank`. Easyquran's `about/+page.svelte:64` `[cta](/contact)` and `faq/+page.svelte:15` open the site's own contact page in a new tab. Fix: `site.isExternal(href)`, as ContactPage already does.
- **`slug()` returns an empty string for Arabic (P1, D/E).** `core/scroll-spy.ts:23-27` `/[^a-z0-9]+/g`; `slug("جمع البيانات")` returns `""`. `core/legal-page.ts:44` falls back to the slug, `legal-document.svelte:61` keys its each block by that id, and `legal-section.svelte:16` gives every Arabic section the id `l-`. Fix: `\p{L}\p{N}` with an index fallback, so no section gets an empty or duplicate id. Anchors and DOM keys that must match across locales come from explicit ids in the data (I18N_PLAN 5.1); the slug is only the fallback.
- **Svelte twins don't pass attributes through (P1, C/F).** The Astro twins spread `...rest`; these Svelte twins don't: SummaryBox, PostHeader, PostContents, ShareBar, PostList, PostCard, PostMeta, TopicCards, MagazineIndex, PostArticle, BlogIndex, ReleaseTimeline, ReleaseDesk, ReleaseTimelinePage, LegalSection, InstallBlock, FaqPage, NotFoundPage, Checks. Checks takes no `class` either (`checks.svelte:5` `let { items }`). Neither twin spreads in Bullets, CheckList, SearchBox, PullQuote, DocsSearch, DocsTitle, DocsPager, DocsNav, ReleaseHead, ReleaseNotes, ReleaseFilters, ReleasePicture, RichBlocks and DocsBlocks. Bullets, CheckList, SearchBox, PullQuote, DocsPager, KindTag and PastReleases have no data-slot.
- **PostHeader drops `back` (P1, F).** `PostHeaderProps` declares `back`; `post-header.svelte:32` / `.astro:35` take it as `back: _back` and never use it. The boilerplate's `(site)/blog/[slug]/+page.svelte:34` passes `back={{ label: 'All posts', href: '/blog' }}`, which renders nothing.
- **PostArticle (P1, A/B/F).** `post-article.svelte:144-146` always renders ShareBar, Byline and BackLink; `share` is only a boolean; no footer snippet. The Svelte twin has no `related` snippet (Astro has `<slot name="related">` at `:177-179`) and no rest. The progress selectors differ: svelte `:100` `"[data-slot='post-article']"` vs astro `:94` `"… [data-slot='prose']"`. The boilerplate builds `blog/[slug]` by hand instead of using PostArticle.
- **FaqPage closing card (P1, A/B/F).** `faq-page.svelte:89` always renders `<BrandIcon icon={siGithub}>` and `target="_blank"` on the first button; the Astro twin shows the icon only for github.com links (`faq-page.astro:27`). `core/faq-search.ts:13-14` makes both `primary` and `secondary` required. Easyquran had to use FaqDocument instead.
- **ContactPage and ContactChannels are two copies of one card (P1, A/B).** `core/contact-page.ts:33` `card` duplicates the inline classes in `contact-channels.svelte:49-52`.
- **ContactPage, AboutPage and FaqDocument have no test surface (P1, F/G).** They aren't in `pieces.json`, have no Storybook story and no anchor on any of the 11 `/kit` pages. Easyquran and the blog use them, and `as/index.ts:67-70` types them with `ComponentProps<typeof …>` instead of shared prop types.
- **LegalDocument API forces workarounds (P1, B).** `core/legal-page.ts:31` makes `id` required, so easyquran `privacy:25` and the blog's `LegalPage.astro:19` pass `id: ""`. `legal-document.svelte:46` `{#if !note}`: a note replaces the "Last updated" line, so easyquran `privacy:48` joins the two into one string. `legal-section.svelte:21` always prints Latin `padStart(2, "0")` numbers, so easyquran `privacy:14-16` strips its own Arabic-Indic numbers with `cleanHeading`. `:50` `hidden min-w-0 lg:block`: no table of contents below lg.
- **Long words overflow titles (P2, D).** No overflow-wrap rule anywhere in brand-core CSS. `post-card.svelte:30`, `post-header.svelte:86`, `docs-title.svelte:22`. Rendered at 320px: the PostCard grows to 872px (page overflows 592px); the PostHeader h1 has scrollWidth 1367 in 272. ReleaseNotes already does this right.
- **DocsSearch (P2, E/C).** `docs-search.svelte:21` takes ⌘/Ctrl+K globally, the same key as CommandPalette (`command-palette.svelte:68`). The Astro version filters every docs menu on the page. `:23` `ml-2 hidden … md:flex` builds in an outer margin and hides the field below md.
- **DocsNav (P2, F).** The `inside` snippet (`:12, :35`) has no Astro slot.
- **AboutPage (P2, B).** `about-page.svelte:36-44` accepts only 7 `AboutIcon` names; easyquran `about:15` and the blog's `AboutPage.astro:12` force their features onto those. It can't pass a lede, note, actions or back link to SitePage. `after` renders inside the page body (`:139`), while ContactPage and FaqDocument render it after the page section.
- **FaqDocument (P2, B).** `faq-document.svelte:30-31` `open={i === 0}`; the answer is a plain string (`<p>{entry.a}</p>`) with no rich text or links.
- **Svelte TopicCards, TopicChips, SearchBox (P2, C/F).** `topic-cards.svelte:22` requires `onChange` even in link mode. `topic-chips.svelte:10` takes no class. `search-box.svelte:13` requires `onChange`. The Astro search-box adds `rounded-control` and `pl-2` that the Svelte twin lacks.
- **DocsTitle breadcrumb (P2, D).** The breadcrumb (`docs-title.svelte:25`) has no `flex-wrap`, and its decorative rings `-right-4` (`:19`) push past the viewport at 320px.

### 6.5 App group

App blocks are Svelte-only by design: `scripts/check-parity.ts:178` rejects an Astro twin for an app block.

- **Auth blocks (P0, A/B/E).** `sign-in-form.svelte:64-111` has fixed ids (`id="email"`, `id="password"`), a fixed field set and a fixed submit button. `sign-up-form.svelte:77,119,140` does the same (`id="password-rules"`). `provider-buttons.svelte:27,35` has `data-sveltekit-reload` and links only, no `onclick`. None of them spread `...rest`. AuthField exists but isn't exported. Easyquran (English and Arabic) hand-rolls all of it: `lib/auth/components/SignInForm.svelte` (171 lines), RegisterForm (259), AuthField, PasswordInput, OAuthButtons and AuthTopBar. Their copy is in 6.6.
- **SettingsSection (P0, A/C).** `settings-section.svelte:6-19` doesn't spread `...rest`. The card at `:39` (`"rounded-card border border-border"`) has no data-slot and no class prop. The footer at `:43-47` is a bare data-slot div with no padding or border. No header `actions` slot, although DetailSection has one. Easyquran wraps every section in `<div {id} tabindex="-1" class="scroll-mt-24 outline-none">` (6 files), hand-rolls `px-4 py-4 sm:px-6` 15 times (StorageSection 7 times, downloads 3 times) and the `border-t border-border px-4 py-4 sm:px-6` footer 3 times (PrivacySection:78, AccountSection:57, AppearanceSection:228). The kit's own boilerplate `settings/profile/+page.svelte:143` does the same.
- **No Banner, acknowledgement or toast recipe (P0, A/E/G).** `sv/index.ts` exports no `ui/*` (no Toaster, Button, Switch, Field or Item). `confirm-action.svelte:7,77` calls `toast.success` from svelte-sonner directly. The boilerplate only works because of the `$brand/ui/sonner` alias (`+layout.svelte:4`). Easyquran's `lib/boot/analytics-notice.ts` rebuilds the "analytics is essential" notice as an infinite-duration sonner toast with its own storage key and its own Toaster copy.
- **PasswordInput (P1, D).** `password-input.svelte:26` ``class={`pr-12 ${authFieldClass}`}``, and `field-class.ts:2` has `px-3` later in the string, so tailwind-merge drops `pr-12`. The eye button sits at `absolute right-1` (`:33`). Rendered: computed padding-right is 12px and text runs 24px under the button in LTR.
- **DetailList (P1, D).** `detail-list.svelte:38-40`: `dd` has `"min-w-0 text-sm"` and no wrap. Rendered at 320px: a URL value overflows `dd` by 315px; the document overflows by 299px.
- **AppPageHeader (P1, D).** `app-page-header.svelte:72` `<h1 class="text-xl font-medium">` inside `min-w-0` with no wrap guard. Rendered: a long title with 5 actions paints under the action buttons at 700px; at 320px the h1 overflows by 659px. The actions row itself wraps fine.
- **FormActions (P1, B/D).** `form-actions.svelte:61`: submit always renders. `:58-60`: cancel renders only when `dirty || pending`; no extra or secondary actions slot. `:46`: the empty `<p class="flex min-h-6">` leaves a blank row on mobile (visible in the boilerplate at 320px). Easyquran `AppearanceSection:227-237` hand-rolls a footer for "Copy CSS" plus "Reset".
- **NoResults (P1, B).** `no-results.svelte:28-31` always renders `<Button variant="outline" href={clearHref}>`; `clearHref` is required (`core/props/app.ts:62`), there's no `onClear`, and there's no rest. Easyquran's `/search` is client-side state.
- **ErrorState (P1, E/B).** `error-state.svelte:101-105,117`: `<svelte:window ononline>` calls `window.location.reload()` when `kind="offline"` and no retry is set, which loses unsaved form state. The compact branch (`:131-155`) silently drops `description`.
- **Link-only collection and table controls (P1, B).** FilterChip `removeHref` is required (`core/props/app.ts:172`), and its Apply button is `type="submit"` (`filter-chip.svelte:142-147`), so it submits any enclosing form. SortMenu needs `hrefFor` and hard-codes the hidden `name="sort"` (`sort-menu.svelte:28`). TablePagination takes `pageHref` only (`table-pagination.svelte:54-69`), and so does SortableHead `href`.
- **CollectionToolbar (P1, E).** `collection-toolbar.svelte:65-74` adds a window `/` hotkey that can't be turned off. `:87` hard-codes `name="q"`.
- **StatCard and StatGrid (P2, D).** `stat-card.svelte:55` `text-xl font-medium` in `stat-grid.svelte:20` `grid grid-cols-2`. Rendered at 320px: "$1,234,567.89" spills 12px past the card border.
- **AppPage vs chrome widths (P2, F).** `app-page.svelte:15` uses `max-w-6xl`/`max-w-3xl`; Container uses 5xl, 46rem and 82rem; the AppShell top header (`:54`) is full-bleed. Rendered at 1600px: the brand sits at x=32 and the content at x=256.
- **Alert and toast twins (P2, F).** Svelte `alert.svelte` has variants default and destructive and always `role="alert"`. Starwind `alert/variants.ts` has default, primary, secondary, info, success, warning and error with an inferred role. Toast is svelte-sonner in Svelte and Starwind's own toast in Astro (the roster records "no provable twin"). The Astro blog has no EmptyState, ErrorState or toast recipe.
- **Parallel re-implementations (P2, A/F).** EmptyState rebuilds `ui/empty`; SettingRow's vertical layout and AuthField rebuild `ui/field`; SettingRow's horizontal layout duplicates `ui/item`. None compose the primitives. EmptyState can't drop its icon (`art` is "icon" or "rings", Inbox by default).
- **Global DOM coupling (P2, E).** ConfirmAction `:55-64` focuses `document.querySelector("h1")` and sets its tabIndex (easyquran has an sr-only h1 at `SettingsShell:47`). RecordSheet `:31-42` hard-codes `matchMedia` 768. BulkActionBar `:41` binds a window Escape tied to `[data-slot="app-table-frame"]`.
- **Overlay styling (P2, F).** `select-trigger.svelte:22` `rounded-md shadow-xs pr-2 pl-3` and `select-item:22` `rounded-sm`, where kit controls use `rounded-control` and `shadow-raised`. Select, DropdownMenu, Popover, Dialog and AlertDialog content use `zoom-in-95 slide-in-from-*-2`; Sheet uses `slide-in-*-10`. `check:motion` allows these (it only checks hover and focus).
- **LiveNotification and LiveWidget (P2, B/F).** `live-widget.svelte:56` hard-codes `Glass … rounded-full py-2 pr-2 pl-4` with a fixed Check icon, and its Button uses `rounded-full`. Svelte-only `onupdate` and `controls` sit outside `LiveWidgetProps`; `live-notification.svelte:5` drops `onupdate` while LiveActivity forwards it. Demo-only, not a usable notification.

### 6.6 Cross-cutting sweep lists

The strings and RTL lists go to I18N_PLAN. The other two feed the sweeps in [step 5](#step-5-cross-cutting-sweeps).

**Hard-coded strings, for I18N_PLAN Phase 3.** They become brand messages with a `labels` override. Pieces that steps 3 to 7 rebuild move their strings in the same change. SettingRow, FormActions, ErrorState, NoResults, CollectionToolbar, BulkActionBar, RecordSheet, UserMenu, WorkspaceSwitcher, AppShell, TablePagination, DetailList, MetricTrend, UsageMeter, all auth blocks, ConsentBanner (essential row, policy link), CommandPalette, FileDrop, CommentThread, NotificationList, CommandBar ("Copy"), CryptoDonate, ProjectRows, LiveBentoCard, ProductWindow, DragWindow, PictureGrid, PricingCompare, PricingPage, PersonalHero, GlyphFooter, BookSteps, CvPage, ContactDirect, AboutEssay, AboutPage, LegalDocument, ContactPage, ContactChannels, SummaryBox, DocsPager, DocsSearch, DocsNav, PostMeta, PullQuote, TopicChips, InstallBlock, ShareBar, KindTag, PostArticle ("TL;DR"), `faqCount`. Formatting found on the way, for I18N_PLAN section 9: MetricTrend's `toLocaleString("en-US")`, FileDrop's KB/MB units, ShareBar's list punctuation (`Intl.ListFormat`) and `faqCount` (a plural message). The SummaryBox story data also repeats "The short version:" (`stories-data-pages.ts:208`, astro-app `pages-data.ts:209`). Counts that need plural messages: BulkActionBar "{count} selected" and "Select all {total}", MetricTrend "points". Concatenated sentences that need whole messages: UsageMeter "of" and "No limit", PostMeta " · Updated ", AboutEssay `${name} on ${label}`.

**RTL physical classes, for I18N_PLAN section 9 and Phase 4.** Brand: NavBar, CommandPalette, CommentThread, TerminalWindow, Question, ExperienceRail, LineTabs, Command (needs `dir="ltr"`), ConsentBanner (floating position). Site: BrandHero, ProductHero, PricingCard, PricingCompare, BookSteps, AboutEssay, SiteLayout skip link, BackLink, SectionHead. Content: PostContents, DocsNav, ReleaseTimeline, RichBlocks, PullQuote, LinkBar, ShareBar, DocsPager, PostCard, NotFoundPage, DocsTitle, TopicCards. App: FilterChip, AppTableFrame, AuthLayout, EmptyState, TablePagination, ConfirmAction, UserMenu, WorkspaceSwitcher, RecordSheet, CollectionToolbar, PasswordInput. ui: Switch, Alert, Select item. Rendered RTL defects a class rule won't catch: the Switch thumb sits 13px outside the track because `rtl:data-[state=checked]:translate-x-[calc(-100%)]` loses to the size group variant (`sv/ui/switch/switch.svelte:30-31`); code and URLs need `dir="ltr"` (`command.svelte:8` reorders `$` and the quotes, `link-bar.svelte:11` swaps its padding); LineTabs hard-codes ArrowRight as "next" (astro `:83-88`); directional icons aren't mirrored in BackLink, SectionHead, PostCard, NotFoundPage, DocsTitle, DocsPager and TablePagination. Pieces this plan rebuilds get logical classes in that change, and mirrored icons once I18N_PLAN Phase 4 ships the set; Phase 4 then treats them as done: Select item (step 1), ConsentBanner and Notice (step 4), PasswordInput (step 6), and NavBar, the heroes and their scrims (`brand-hero.svelte:44`, `product-hero.svelte:42`), the footers, and the RailNav, Timeline, PagerLink, ListRow, WindowChrome and comment composites (step 7).

**Roots without `...rest`.** Listed per group in 6.2 to 6.5, plus ConsentBanner, SettingRow, SettingsSection, NoResults and the auth blocks.

**Text columns that need `min-w-0` and `overflow-wrap`.** Hero, SectionHead, StatusPanel, DotFooter, PostCard, PostHeader, DocsTitle, DocsPager, DetailList, AppPageHeader, Notice, ConsentBanner, NotificationList, CatalogCard, CommandPalette footer, StatCard.

## 7. The primitive layer

Parts come before the composites built on them, both in `pieces.json` and in the build order.

Every primitive here meets I18N_PLAN's standards (see [Relation to I18N_PLAN](#2-scope-and-method)): text comes from brand messages with a `labels` override, classes are logical, and directional icons use I18N_PLAN's mirroring once its Phase 4 ships it.

### 7.1 Banner

**Group:** brand (both kits; it can't be an app piece, because app pieces are Svelte-only).

**Props** (`core/props/components.ts`):

```ts
export type BannerProps = {
  variant?: "card" | "bar";
  floating?: boolean;
  placement?: "end" | "start" | "center";
  tone?: Tone;
  title?: string;
  description?: string;
  dismissible?: boolean;
  persist?: string;
  open?: boolean;
  labels?: { dismiss?: string };
};
```

- `variant`: "card" by default.
- `floating`: false by default.
- `placement`: only applies to a floating card. It uses logical `end-6` / `start-6`, so consumers never fight `sm:right-6` through `class`, and RTL works.
- `tone`: IconTile tone and accent; neutral by default.
- `persist`: a storage key. If it's set and already stored, the banner stays hidden; dismissing writes it.
- `open`: visibility; bindable in Svelte, initial state in Astro.

**Parts:**

| Part                        | Svelte                                    | Astro                              | `data-slot`          |
| --------------------------- | ----------------------------------------- | ---------------------------------- | -------------------- |
| Root                        | `class` and `...rest`                     | `class` and `...rest`              | `banner`             |
| Icon, in IconTile           | `icon` snippet                            | `icon` slot                        | `banner-icon`        |
| Content column              | —                                         | —                                  | `banner-content`     |
| Title                       | `title` prop or `heading` snippet         | `title` prop or `title` slot       | `banner-title`       |
| Body                        | `description` prop or `children`          | `description` prop or default slot | `banner-description` |
| Full-width extra content    | `panel` snippet                           | `panel` slot                       | `banner-panel`       |
| Actions (zero, one or many) | `actions` snippet, receives `{ dismiss }` | `actions` slot                     | `banner-actions`     |
| Close button                | rendered when `dismissible`               | same                               | `banner-dismiss`     |

Consumers adjust inner parts with arbitrary variants on the root, for example `[&_[data-slot=banner-actions]]:justify-start`.

**Behaviour:**

- Any element with `data-banner-dismiss` inside the banner closes it, in both kits (event delegation on the root). So `<Button data-banner-dismiss>{analytics_notice_ack()}</Button>` works the same in Svelte and Astro. Svelte also passes `dismiss` to the `actions` snippet. The root always carries `data-banner`, which the Astro script mounts on, so a piece that overrides `data-slot` still works.
- Dismissing hides the banner, writes `persist` when set, and dispatches a bubbling `banner:dismiss` event (`detail: { key }`) on the root. Svelte also calls `ondismiss` and updates a bound `open`.
- When `persist` is set, the banner renders `hidden` and reveals on mount when nothing is stored, so there's no flash (the same approach ConsentBanner uses today).
- Other tabs stay in sync through the `storage` event.
- New core module `core/banner.ts` (exported as `@hmziqrs/brand-core/banner`):

```ts
export const BANNER_EVENT = "banner:dismiss";
export function readDismissed(key: string): boolean;
export function writeDismissed(key: string): void;
export function onDismissed(key: string, run: () => void): () => void;
```

**Layout, with the audit's fixes built in:**

- Card: `w-full max-w-sm rounded-overlay p-6`; bar: `w-full border-t px-6 py-4` with an inner wrapper sized by the container token (not a hard-coded `max-w-[82rem]`).
- Content column: `min-w-0 flex-1 [overflow-wrap:anywhere]`.
- Actions: `flex flex-wrap gap-2`; in the bar at md and up, beside the content.
- Floating card: `fixed inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-6 sm:w-full sm:max-w-sm` plus `sm:end-6`, `sm:start-6` or centred, from `placement`.
- Motion: fade only, until [decision 2](#10-decisions-needed) settles the overlay-motion policy.

**Accessibility:** a `<section>` labelled by the title (or the description when there's no title). It doesn't take focus. The close button's `aria-label` is `labels.dismiss ?? brandkit_common_close()`.

**Usage, easyquran's case without ConsentBanner:**

```svelte
<Banner floating persist="eq-analytics-notice" title={analytics_notice_title()}>
  {analytics_notice_body()}
  {#snippet actions({ dismiss })}
    <Button size="sm" onclick={dismiss}>{analytics_notice_ack()}</Button>
    <Button size="sm" variant="link" href={localizeHref("/privacy")}>{privacy_policy()}</Button>
  {/snippet}
</Banner>
```

```astro
<Banner floating persist="eq-analytics-notice" title={analytics_notice_title()}>
  {analytics_notice_body()}
  <Fragment slot="actions">
    <Button size="sm" data-banner-dismiss>{analytics_notice_ack()}</Button>
    <Button size="sm" variant="link" href={localizeHref("/privacy")}>{privacy_policy()}</Button>
  </Fragment>
</Banner>
```

The text is the project's own messages (I18N_PLAN 3.5), and `localizeHref` keeps the link in the current locale. Banner itself owns only its close label.

**Pieces rebuilt on Banner:** ConsentBanner, the NavBar announcement strip (persisted per announcement `id`, see step 4), the surface of I18N_PLAN's language-suggestion banner (Phase 8), and any future announcement or acknowledgement.

### 7.2 ConsentBanner rebuilt on Banner

**What stays exactly the same (the public API):**

- Props: `kinds`, `policy`, `title`, `lede`, `labels`, `variant`, `floating` (still `true` by default), `storageKey`, `class`, and Svelte's `onsave`. The default wording stays, but it comes from brand messages instead of `site.strings.consent`: `kit` pack messages, and `brandkit_common_back` for Back (I18N_PLAN 3.6 and section 6), as I18N_PLAN section 11 already lists.
- `data-slot="consent-banner"` on the root (passed through Banner's rest spread, which comes after its own `data-slot`), plus `data-variant`, `data-key`, `data-kinds`, `data-consent-panel`, `data-consent-actions`, `data-consent-save` and `data-consent="none|all|choose|save|back"`. The root keeps Banner's `data-banner` attribute, so Banner's script still mounts on it. The Astro client script keeps working unchanged.
- Storage format and the `consent:change` event through `core/consent.ts`, so existing `onConsent()` callers are unaffected.

**How it maps onto Banner:**

- Cookie icon → `icon`.
- `title` → title; `lede` plus the policy link → description.
- The preferences list → `panel`.
- Decline, Accept and Choose (and Save and Back while choosing) → `actions`.
- Internal `shown` → `open`. Banner's `persist` isn't used; consent storage stays in `consent.ts`.

**New, all optional (nothing breaks):**

```ts
export type ConsentBannerProps = {
  kinds?: readonly { id: string; label: string; body: string }[];
  policy?: string;
  title?: string | false;
  lede?: string;
  labels?: {
    decline?: string;
    accept?: string;
    choose?: string;
    save?: string;
    back?: string;
    acknowledge?: string;
    policy?: string;
    essential?: string;
    essentialNote?: string;
    essentialLabel?: string;
  };
  variant?: "card" | "bar";
  floating?: boolean;
  storageKey?: string;
  mode?: "choice" | "notice";
};
```

- `mode`: "choice" by default, which is today's behaviour.
- `icon` and `actions` snippets (Svelte) and slots (Astro) override the defaults.
- New `kit` pack messages, in every brand locale: `brandkit_kit_consent_acknowledge` ("Got it") and `brandkit_kit_consent_notice_lede`. The Arabic starts as a draft for native review (I18N_PLAN decision 5).

**`mode="notice"` (the essential notice):**

- No Decline, no Choose, no preferences panel.
- One primary acknowledge action (`labels.acknowledge ?? brandkit_kit_consent_acknowledge()`).
- The policy link stays.
- The lede defaults to `lede ?? brandkit_kit_consent_notice_lede()`.
- Acknowledging writes every kind as `true` under `storageKey` ([decision 4](#10-decisions-needed)). The banner stays hidden on later visits, other tabs hide it through `storage`, existing `onConsent()` gates open, and Svelte's `onsave` fires with every kind id.
- Notice mode is for processing that doesn't need opt-in. It must not be used to imply consent for something that does.

Easyquran's case becomes:

```svelte
<ConsentBanner
  mode="notice"
  storageKey="eq-analytics-notice"
  policy={localizeHref("/privacy")}
  title={analytics_title()}
  lede={analytics_notice_lede()}
/>
```

**Fixed along the way (visual only):**

- The floating card uses `placement` (logical `end-6`), so it follows `dir="rtl"`, and a consumer can move it without fighting `sm:right-6`.
- The text column is `min-w-0 flex-1` and wraps long words, so the buttons stay on screen.
- The bar's inner width comes from the container token.
- Svelte spreads `...rest`, matching Astro.

### 7.3 Notice actions

Notice gains an `actions` snippet (Svelte) and slot (Astro) rendered in a `data-slot="notice-actions"` row, with `pe-*` instead of `pr-16`, a `notice` data-slot on the root, `grid-cols-[auto_minmax(0,1fr)]`, `break-words`, `text-start` and a `leading-snug` title. Notice stays the static, in-flow callout; Banner is the attention surface with actions and dismissal.

### 7.4 Other primitives

| Primitive                                      | Group, kits   | Props (file)                                                                                                | Slots or snippets                             | Rebuilt on it                                                                                                                       |
| ---------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `recipes.container` token                      | core          | `{ narrow, default, wide }` in `core/recipes.ts`                                                            | —                                             | Container, NavBar, SiteFooter, ConsentBanner bar, PostHeader, CryptoDonate, AppPage, LivePages                                      |
| ListRow                                        | brand, both   | `ListRowProps { href?, as? }` (`components.ts`)                                                             | leading, title, meta, actions                 | NotificationList rows, FileDrop items, CommandPalette items, CatalogCard rows, PersonCard row                                       |
| WindowChrome                                   | brand, both   | `WindowChromeProps { title, dots? }`                                                                        | icon, actions                                 | TerminalWindow, ProductWindow, DragWindow                                                                                           |
| CommentList and CommentComposer                | brand, both   | `CommentListProps`, `CommentComposerProps`                                                                  | item, composer                                | CommentThread                                                                                                                       |
| Announcement                                   | brand, both   | on `BannerProps`                                                                                            | —                                             | NavBar announcement strip (exported on its own)                                                                                     |
| FooterShell, with FooterBrand and FooterBottom | site, both    | `FooterShellProps { family?, size? }` (`sections.ts`)                                                       | stage, brand, columns, legal, legalAfter, end | MaterialFooter, DotFooter, GlyphFooter, HeatFooter, VoxelFooter, HatchFooter, CalmFooter, SiteFooter                                |
| HeroShell                                      | site, both    | `HeroShellProps { align, scrim? }` with a logical scrim (`site.ts`)                                         | stage, heading, lede, actions, note, aside    | Hero, ProductHero, BrandHero, PersonalHero, PricingPage header, AboutEssay header                                                   |
| SectionBlock                                   | site, both    | `SectionProps` plus `pad` and `id`                                                                          | head or heading, default                      | StepsSection, PictureSection, ProjectsSection, SurfaceBento, CatalogSection, BookSteps, CommitmentCards, FaqSection, NewsletterBand |
| Accent split helper                            | core          | `splitAccent(title, accent)` returning lead, hit and tail                                                   | —                                             | AccentTitle, PricingPage, AboutEssay and the 3 other copies                                                                         |
| Pricing tier action                            | core          | `PricingTier.href?` (`core/data.ts`)                                                                        | per-tier `action` snippet/slot                | PricingCard, PricingCompare, PricingPage                                                                                            |
| RailNav                                        | content, both | `RailNavProps { items, current }` (`content.ts`)                                                            | item                                          | PostContents, DocsNav, Toc, FaqPage topics, LegalDocument contents                                                                  |
| Timeline                                       | content, both | `TimelineProps`                                                                                             | node, item                                    | ReleaseTimeline (both modes), ExperienceRail                                                                                        |
| ChannelCard                                    | content, both | `ChannelCardProps { href, label, value, copy?: boolean, labels? }`                                          | icon, action                                  | ContactPage, ContactChannels (cards and list), ContactDirect                                                                        |
| CtaPanel                                       | content, both | `CtaPanelProps { title, line? }`                                                                            | actions                                       | FaqPage closing card, LegalDocument questions aside, AboutPage closing, PostArticle footer                                          |
| PagerLink                                      | content, both | `PagerLinkProps { href, kind: "prev" or "next", label?, labels? }` (not `dir`, which is the HTML attribute) | —                                             | DocsPager, BackLink, PostCard link, NotFoundPage button                                                                             |
| NumberedHeading                                | content, both | `NumberedHeadingProps { number? }`, formatted with I18N_PLAN's `formatNumber`                               | —                                             | LegalSection, PostList row numbers, Question numbers                                                                                |
| SettingsBlock and SettingsFooter               | app, Svelte   | `SettingsBlockProps`, `SettingsFooterProps` (`app.ts`)                                                      | status, actions                               | SettingsSection, FormActions, SkeletonSettings, RecordSheet footer                                                                  |
| FieldRow, on `ui/field`                        | app, Svelte   | `FieldRowProps { for?, orientation }` with auto ids and `aria-describedby`                                  | label, description, error, status, control    | SettingRow, AuthField, ConfirmAction's typed input                                                                                  |
| FormFooter                                     | app, Svelte   | `FormFooterProps`                                                                                           | status, actions                               | FormActions                                                                                                                         |
| InlineConfirm                                  | app, Svelte   | `InlineConfirmProps`                                                                                        | trigger, confirm                              | easyquran's StorageArtifactRow and "Remove all" flow                                                                                |
| SegmentedMeter                                 | app, Svelte   | extends `UsageMeterProps`                                                                                   | legend                                        | UsageMeter (easyquran's UsageBar)                                                                                                   |
| PageTabs                                       | app, Svelte   | `PageTabsProps` with `href` or `onSelect` and a sticky option                                               | —                                             | AppPageHeader tabs (`:98`), easyquran SettingsShell                                                                                 |
| Toaster and `notify()`                         | app, Svelte   | `labels?`, passed to svelte-sonner's `containerAriaLabel` and `closeButtonAriaLabel`.                       | —                                             | ConfirmAction `successMessage`, RecordSheet                                                                                         |
| AuthField, AuthDivider exports                 | app, Svelte   | existing                                                                                                    | —                                             | all auth blocks                                                                                                                     |
| IconButton                                     | ui, Svelte    | `ButtonProps`                                                                                               | —                                             | easyquran's local icon-button                                                                                                       |

The Props column lists structural props. Every primitive here with built-in text also takes `labels?` with brand message defaults (I18N_PLAN 3.5); PagerLink's are `brandkit_common_previous` and `brandkit_common_next`.

### 7.5 Package surface and tooling

- `@hmziqrs/brand-svelte` exports: `./ui/*`, `./styles/sources.css`, `./styles/variants.css`.
- `@hmziqrs/brand-core/sources.css` for core class modules.
- Source scanning in the brand Vite plugin that I18N_PLAN Phase 1 builds (section 3.3), ported from `packages/brand-astro/integration/import-graph.ts` and `sources.ts`: it writes a generated `sources.css` with only the kit files the app imports, and warns about missing ones.
- brand-check rules: `kit-shadow` (local copies of kit primitives), `sources` (transitive kit imports covered by `@source`) and a wider `controls` rule. Physical direction classes are I18N_PLAN's `rtl` rule (8.1 item 16), not a rule here.
- Registry items as `registry:ui`, utils as `brand-utils.ts`.
- Configurable `cn` (`setBrandCn()` or token-derived sizes).

## 8. Implementation plan

Steps 0 and 1 change no text and break nothing, so they can ship in 0.2.x. Steps 3 to 8 ship in 0.3.0 with I18N_PLAN, which cuts that release in its Phase 6, so they land before it. Anything that slips ships in 0.3.x only if it breaks nothing. A breaking item that slips waits for the next minor release.

### Repo machinery checklist for every new or rebuilt piece

1. Props type in `packages/brand-core/src/props/<group>.ts`, exported from `props.ts` (`check:parity` fails if a twin doesn't use it).
2. A `pieces.json` entry, with parts listed before the composites that use them (`registry:generate` assigns shared helpers to the first piece that imports them).
3. The Svelte twin under `packages/brand-svelte/src/lib/` and the Astro twin under `packages/brand-astro/src/`, both exported from their kit's `index.ts`. App pieces are Svelte-only.
4. A Storybook story whose id matches the roster's `svelte` field, and a `<section id="piece-<astro>">` anchor on a `boilerplates/astro-app/src/pages/kit/*.astro` page.
5. A fixture in `packages/brand-roster/markup-fixtures.json` (`check:markup` renders both twins with it and compares).
6. `bun run registry:generate`.
7. Gates: `bun run lint` after every edit; `check:parity`, `check:registries`, `check:markup`; `bun run check` before finishing.
8. A `CHANGELOG.md` `[Unreleased]` entry. Anything breaking starts with `**Breaking:**` and has a `Migrate:` sub-item.
9. Text and direction to I18N_PLAN's standards: brand messages for every string, in every brand locale; a `labels` prop; plural messages for counts and whole messages for sentences; `<bdi>` around user content and `dir="ltr"` on code and URLs; logical classes; I18N_PLAN's icon mirroring and Arabic folding for search (from its Phase 4, see step 2); `Intl.Collator(locale)` for sorting; `Intl` with an explicit locale; Astro client scripts read their text from server-rendered `data-*` attributes. I18N_PLAN's kit checks (8.2) join the gates as its phases add them. Until Phase 3 reaches zero, new and rebuilt pieces must already pass them.

### Step 0: land the SettingRow fix

- Keep the diff, change `sm:items-end` to `sm:items-end-safe`, optionally let slot buttons wrap.
- Add a "Row, long description" stress story to `setting-row.stories.svelte`.
- Leave its strings alone: step 6 moves them to brand messages.
- CHANGELOG: Fixed.

### Step 1: package surface (unblocks easyquran, no visual change)

- Upstream easyquran's select-item logical classes and tooltip `(hover: none)` guard into `sv/ui/`.
- Add `./ui/*`, `./styles/sources.css` and `./styles/variants.css` to brand-svelte's exports; add `packages/brand-core/sources.css`, with a `./sources.css` export and a `files` entry in brand-core's `package.json`.
- Fix `sv/docs/introduction.svelte:7` and add an npm install section to the brand-svelte README.
- Gates: `check:exports`, `check:packed`, `check:fresh-package`, typecheck.
- CHANGELOG: Added.
- Then easyquran can replace `layout.css:5-12` with one import and delete its local ui copies one by one.
- This is the kit side of the `@source` item in I18N_PLAN Phase 7. Easyquran can switch now; Phase 7 still lists it.
- No ui file imports messages yet. Once I18N_PLAN Phase 3 migrates them, `./ui/*` consumers need the brand Vite plugin, and `check:fresh-package` needs a fixture with Paraglide (I18N_PLAN Phase 2).

### Step 2: wait for the i18n foundation

- I18N_PLAN Phases 0 to 2 land first: the spike, the brand message packs and check, the brand Vite plugin, the repo's own `project.inlang` and Storybook's locale toolbar.
- Steps 3, 4, 6 and 7 write their text as brand messages from the start.
- Steps 4, 6 and 7 run during I18N_PLAN Phase 3, like step 5. When Phase 3 reaches a piece they rebuild, the rebuild is that piece's Phase 3 change. Step 4 is the Phase 3 change for ConsentBanner, Notice and the NavBar announcement.
- I18N_PLAN builds the mirrored icon set, `formatNumber` and Arabic folding in Phase 4. A rebuilt piece that needs them (PagerLink, NumberedHeading, LegalDocument numbers, CommandPalette search) moves its text in Phase 3 and switches its icons, numbers and search in Phase 4.
- This plan adds no strings context, no KitStrings namespaces and no text in `setBrandSite`.

### Step 3: Banner

1. Core: `core/banner.ts`, its `package.json` export, a test in `packages/brand-core/test/`; `BannerProps` in `props/components.ts`; the `recipes.container` token in `core/recipes.ts`, which the bar's inner wrapper uses. Banner's only text is its close label, `brandkit_common_close`.
2. `pieces.json` entry in the brand group, before NavBar and ConsentBanner:

```json
{
  "name": "Banner",
  "group": "brand",
  "svelte": "custom-banner--card",
  "astro": "banner",
  "svelteFile": "components/banner.svelte",
  "svelteItem": "banner",
  "astroItem": "banner",
  "props": "BannerProps"
}
```

3. `sv/components/banner.svelte` and `as/components/banner.astro` (with a `mountEach("[data-banner]")` script for dismiss and persist), exported from both `index.ts` files.
4. `sv/components/banner.stories.svelte`, title `Custom/Banner`: Card, Bar, Inline, Floating start, One action, No actions with dismiss, Persisted, Long text at 320, and Arabic through the locale toolbar. Gallery anchor `<section id="piece-banner">` in `boilerplates/astro-app/src/pages/kit/site.astro`, next to `piece-consent-banner`.
5. Fixture:

```json
"Banner": {
  "props": { "title": "Analytics are always on", "variant": "card" },
  "slots": {
    "default": "<p>We count page reads to keep the app fast.</p>",
    "actions": "<button data-banner-dismiss>Got it</button>"
  }
}
```

6. `registry:generate`, then `check:registries`, `check:parity`, `check:markup`, `bun run lint`.

### Step 4: ConsentBanner on Banner, Notice actions, NavBar announcement

- Rebuild both ConsentBanner twins on Banner as in [7.2](#72-consentbanner-rebuilt-on-banner); extend `ConsentBannerProps` with optional fields only; add a "Notice" story and a gallery example; update the fixture if the markup changed in both twins.
- Add `kit` pack messages `brandkit_kit_consent_acknowledge` and `brandkit_kit_consent_notice_lede` in every brand locale. Move all ConsentBanner text to brand messages, overridable through its props and `labels`: title, lede, kinds, the five buttons, the policy link and the essential row. Back uses `brandkit_common_back` (I18N_PLAN 3.6); the rest are `kit` messages.
- Notice `actions` ([7.3](#73-notice-actions)).
- NavBar announcement on Banner. `announcement` gains an optional locale-independent `id`. With it, Banner's `persist` is `${announcementKey}:${id}`, so a new announcement shows again and a dismissal holds in every locale. Without it, closing lasts for the page view. Stored text dismissals don't carry over. Its close label stays "Close the announcement", as a `kit` message passed to `labels.dismiss`. Export it.
- Draft CHANGELOG for steps 3 and 4 (0.3.0). Step 0 has its own Fixed entry:

```md
## [Unreleased]

### Added

- `Banner` in `@hmziqrs/brand-svelte` and `@hmziqrs/brand-astro`: card or bar, floating or inline, with icon, title, body, panel and actions slots (Astro) / snippets (Svelte), an optional close button and optional dismiss persistence (`persist`), backed by `@hmziqrs/brand-core/banner`.
- `ConsentBanner` `mode="notice"` for essential processing: one acknowledge action and the policy link, no decline and no preferences. New `labels.acknowledge`, `labels.policy`, `labels.essential`, `labels.essentialNote` and `labels.essentialLabel`, and `icon` and `actions` slots (Astro) / snippets (Svelte).
- `Notice` `actions` slot (Astro) / snippet (Svelte).

### Fixed

- `ConsentBanner`'s floating card sits at the inline end, so it follows `dir="rtl"`, and its text column wraps long words instead of pushing the buttons off-screen.
```

### Step 5: cross-cutting sweeps

Do these in the same PRs as I18N_PLAN Phase 3, in its order, so each file is opened once. Files Phase 3 doesn't touch get one PR per group. The lists are in [6.6](#66-cross-cutting-sweep-lists):

- `[overflow-wrap:anywhere]` in the type recipes; `min-w-0` / `minmax(0,1fr)` on text columns.
- Container, PostHeader, CryptoDonate, AppPage and LivePages use `recipes.container`; NavBar and SiteFooter honour `size` when step 7 rebuilds them ([decision 1](#10-decisions-needed); flipping the default is **Breaking**, see [section 9](#9-breaking-changes-register)).
- `...rest` and inner `data-slot`s on every root that steps 4, 6 and 7 don't rebuild; rebuilt pieces get theirs in their own step. The `check:parity` assertion that each twin spreads rest lands at the end of step 7. It is the same script I18N_PLAN 8.2 extends for message keys.
- Svelte `{#each}` keys by index or id.
- RTL is not part of this step. I18N_PLAN Phase 4 owns it, with [6.6](#66-cross-cutting-sweep-lists) as its input.
- CHANGELOG: Fixed.

### Step 6: app layer (Svelte only)

- SettingsBlock, SettingsFooter, FieldRow, FormFooter; SettingsSection rest, `actions` and data-slots.
- SettingRow on FieldRow, with its status text as brand messages.
- PasswordInput: `cn(authFieldClass, "pe-12")` and `end-1` (finding 12). This also covers its RTL item in 6.6.
- Auth blocks: a `labels` prop backed by I18N_PLAN's `auth` pack, `fields`/`actions` snippets, `$props.id()` ids, provider `onclick`; export AuthField and AuthDivider.
- Toaster and `notify()` export; ConfirmAction stops importing svelte-sonner directly.
- `on*` callback alternatives for NoResults, FilterChip, SortMenu, TablePagination and SortableHead; FilterChip Apply becomes `type="button"`.
- `hotkey={false}` on CollectionToolbar; `returnFocus` on ConfirmAction.
- ErrorState reload becomes opt-in (**Breaking**, see section 9).
- InlineConfirm, SegmentedMeter, PageTabs, IconButton.

### Step 7: brand, site and content primitives

In I18N_PLAN Phase 3's order, with each composite's parts first ([step 2](#step-2-wait-for-the-i18n-foundation)):

- FooterShell, then the seven footers and SiteFooter (add `family`, `legalAfter`, `end`; honour `size`; move VoxelFooter `socials` into its type).
- HeroShell, then the heroes; SectionBlock, then the section blocks.
- RailNav, Timeline, ChannelCard, CtaPanel, PagerLink, NumberedHeading, then their composites.
- ListRow, WindowChrome, and CommentList with CommentComposer, then NotificationList, FileDrop, CommandPalette, CatalogCard, PersonCard, TerminalWindow, ProductWindow, DragWindow and CommentThread on them.
- Per-tier pricing `href`; optional `compare` and `faq`; grid by tier count.
- Shared accent split; PostHeader `back`; RichText external check; Svelte SiteHead path (canonical policy stays with I18N_PLAN decision 8); CommandPalette `href`; `hotkey={false}` on CommandPalette and DocsSearch.
- LegalDocument: optional id, date and note together, section numbers through I18N_PLAN's `formatNumber` instead of `padStart`, contents below lg.
- Roster entries, stories, anchors and fixtures for ContactPage, AboutPage and FaqDocument.
- Unicode `slug()` (**Breaking**).
- NavBar: lg breakpoint in both kits, start/end/menu snippets, honour `size`, logical classes. I18N_PLAN's LocaleSwitcher (Phase 8) goes in the `end` snippet.

### Step 8: consumer tooling

- Source scanning in the brand Vite plugin (I18N_PLAN 3.3); brand-check `sources`, `kit-shadow` and the wider `controls` rule; stop exempting shipped ui once the overlay-motion policy is in the profile.
- Registry item types, in 0.3.0 so consumers re-copy once (I18N_PLAN section 11); configurable `cn`.
- Solana and other heavy dependencies become optional peers (**Breaking** for CryptoDonate users).
- Button variant names aligned across kits (**Breaking**).

## 9. Breaking changes register

All of these ship in 0.3.0 and join I18N_PLAN's breaking changes (section 11) as one register. Each needs a `**Breaking:**` CHANGELOG entry with a `Migrate:` line.

| Change                                                                             | Step | Migrate                                                             |
| ---------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------- |
| Container default becomes the wide width (only if decision 1 picks it)             | 5    | Pass the old size explicitly where you want `max-w-5xl`             |
| Svelte NavBar collapses at lg instead of md                                        | 7    | Nothing to do; check 768 to 1023px layouts                          |
| Button and ButtonLink variant names aligned across kits                            | 8    | Rename `variant` values per the mapping chosen in decision 5        |
| ErrorState no longer reloads the page on `online`                                  | 6    | Pass `reloadOnline` to keep the old behaviour                       |
| `slug()` keeps Unicode letters and digits                                          | 7    | Pass explicit ids where you link to non-ASCII heading anchors       |
| Solana and other heavy dependencies become optional peers                          | 8    | Install them if you use CryptoDonate                                |
| Registry ui items become `registry:ui` and the utils item becomes `brand-utils.ts` | 8    | Re-copy registry components once, together with I18N_PLAN's re-copy |

Behaviour changes that aren't breaking but go under Changed or Fixed: RichText opens internal links in the same tab; ConsentBanner's floating card follows `dir="rtl"`; overlays lose zoom/slide if decision 2 bans them; PostHeader renders `back` where it was already passed; FilterChip's Apply button stops submitting an enclosing form (it becomes `type="button"`); NoResults' `clearHref` becomes optional, and its clear button renders only when `clearHref` or `onClear` is passed; the NavBar announcement remembers dismissals per `id`, so stored dismissals reset once.

## 10. Decisions needed

These are this plan's decisions. I18N_PLAN section 12 numbers its own; a bare "decision N" in this plan means this list.

1. **Container default.** Keep `max-w-5xl`, add the `recipes.container` token and honour `size` everywhere (not breaking; recommended), or flip the default to 82rem (breaking)? **Decided:** keep `max-w-5xl`; `recipes.container` drives Container, AppPage, PostHeader, CryptoDonate and LivePages.
2. **Overlay motion policy.** The kit README allows overlays to "fade and slide in"; easyquran's config bans slide and zoom. Which should the brand-check profile encode? Banner ships fade-only either way. **Decided:** floating overlays fade only (no zoom, no slide); sheets and drawers keep their edge slide. The `motion` rule encodes it for both profiles, and the kit no longer exempts its own ui.
3. **Tailwind sourcing.** Ship `sources.css` over the whole `dist` now (+11.9 KB gzip in easyquran) and source scanning in the brand Vite plugin later? Recommended. **Decided:** both now: `sources.css` ships, and `brandI18n()` writes `brand-sources.css` from the import graph (`sources: false` opts out).
4. **Notice-mode storage.** Write every kind as `true` under the consent key (recommended: existing `onConsent()` gates keep working), or use a separate acknowledgement key? **Decided:** every kind as `true` under the consent key.
5. **Button variant naming.** Make orange `default` in both kits (Svelte's naming) or `primary` in both (Starwind's naming)? **Decided:** orange `default` in both; `primary` and `error` stay as aliases; Astro's old foreground `default` is `foreground` in both kits (**Breaking** for Astro `variant="default"`).

## 11. Coverage: checked and found fine

- **Brand:** Wordmark, Mark, Marker, Rings, CornerRings, BandArcs, RingGauge, Scene, IconTile, Tag (outside CatalogCard), FooterColumns, FooterFamily, FooterSocials, SiteFooter layout (minimal, columns and simple at 320px with unbroken labels), DataTable (scrolls inside its container as intended), FileDrop layout (RTL at 320, truncates), PersonCard, StatTile, StepCards, MaterialCard, MaterialStage, Bento, Toc, LineTabs layout, ThemedImage, SocialIcon, NewsletterForm (layout and twin parity, apart from `note` slot vs `noteContent` snippet naming), CopyButton, ThemeInit, Turnstile (Astro-only), and the decorative fields and shaders.
- **Site:** HeroTitle, HeroLede, HeroActions, HeroNotes, HeroNote (thin, with rest and data-slot), OutlineCard, Section (apart from rhythm), SitePage (apart from the PageIntro actions drift), BrandDevCheck, AccentTitle (Astro), CvPage layout (no overflow at 320px), GlassBand layout, CalmFooter, SiteHead (Astro).
- **Content:** Prose, BigNumbers, EmptyNote, Byline (RTL at 320px fine), KindTag (apart from the raw label), ReleaseHead, ReleasePicture, ReleaseFilters, ContactChannels cards at 320px, LegalPage (only a magic `-80` scroll offset), Checks and InstallBlock (apart from rest and the label), Bullets and CheckList (apart from data-slot and rest), ShareBar network choice. MagazineIndex, BlogIndex, ReleaseDesk, ReleaseTimelinePage, DocsReference and DocsBlocks were read in code only.
- **App:** DataState; SkeletonText, SkeletonTable, SkeletonStats, SkeletonDetails, SkeletonSettings; TableStateRow, TableSkeletonRows, RowCheckbox, SelectAllCheckbox; RowActions layout; DetailSection (actions slot, spreads rest); MetricTrend and UsageMeter layout; EmptyState actions (zero, one or custom all work). BulkActionBar wraps cleanly at 320px with 4 actions. SettingsSection renders correctly in RTL at 1280 and its lg grid works at 1024. The boilerplate's `/app/sign-in` has no overflow at 320 or 1024. In RTL: AppShell top layout, RecordSheet title and close button, Select items don't overlap.
- **Integration:** the blog's Astro integration generates its `@source` list, and the blog composes AboutPage, LegalDocument, NewsletterForm and PostList with no local primitive copies; the Svelte kit's `blocks/app/**` has no ban or scale findings under easyquran's rules; easyquran's migrated scope passes brand-check with 0 findings; bits-ui dedupes to one instance in easyquran; the `$brand` alias is resolved to relative imports in `dist`; ConsentBanner's classes are all present under easyquran's CSS.

## 12. Evidence

Screenshots and the injected stress scripts are in the session scratchpad, which is temporary (a reboot or cleanup can clear it):

- `/private/tmp/claude-501/s/178813151602/scratchpad/row/`: SettingRow before and after.
- `/private/tmp/claude-501/s/178813151602/scratchpad/consent/`: ConsentBanner card in RTL, bar at 1280, card at 320.
- `/private/tmp/claude-501/s/178813151602/scratchpad/brand/`: ConsentBanner long text, Notice, NavBar, CommandPalette, NotificationList, CommentThread, Command, TerminalWindow, Segmented, CatalogCard, Question, ExperienceRail.
- `/private/tmp/claude-501/s/178813151602/scratchpad/site/`: Hero, SectionHead, StatusPanel, Container at 1600, BrandHero RTL, SurfaceBento, PricingPage, PricingCard RTL, DotFooter.
- `/private/tmp/claude-501/s/178813151602/scratchpad/content/`: LegalDocument RTL, PostContents, DocsNav, ReleaseTimeline, PullQuote, DocsPager, PostCard, PostHeader, DocsTitle, ShareBar.
- `/private/tmp/claude-501/s/178813151602/scratchpad/app/`: PasswordInput, Switch RTL, DetailList, AppPageHeader, FilterChip, AppTableFrame, AuthLayout, EmptyState, TablePagination, StatGrid, Notice, AppShell at 1600.
- `/private/tmp/claude-501/s/178813151602/scratchpad/integration/`: easyquran checkbox, and the brand-check experiment output (`bc-experiment.json`).
