# Changelog

Every release of the hmziq brand kit. `@hmziqrs/brand-core`, `@hmziqrs/brand-astro`, `@hmziqrs/brand-svelte` and `@hmziqrs/brand-check` share one version and ship together, each with this file. The site shows it at [brand.hmziq.rs/changelog](https://brand.hmziq.rs/changelog/).

The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the versions follow [Semantic Versioning](https://semver.org/). Each release is a `## [version] - YYYY-MM-DD` heading, an optional one-line title in italics, then `### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed` or `### Security` lists. Changes waiting for the next release go under `## [Unreleased]`. A change a site has to act on starts with `**Breaking:**` and has a `Migrate:` sub-item, so moving up a version means reading only those.

## [Unreleased]

### Added

- Translations: every brand component renders its text from Paraglide message packs shipped in `@hmziqrs/brand-core/messages/<pack>/{locale}.json` (packs `common`, `kit`, `app`, `auth`, `comments`, `notifications`, `command`, `questionnaire`, `donate`, `live`, `cv`, `pricing`), in English and Arabic. Keys are `brandkit_<pack>_<name>`; a project overrides any of them in `messages/brand/{locale}.json`. The Arabic packs still need a native review.
- A `labels` prop on every component with text, to override its words per instance (`SidebarLabels`, `ComboboxLabels`, `ConsentLabels` and the other label types are exported).
- `brandI18n()` in `@hmziqrs/brand-core/vite`: wires the Paraglide Vite plugin with `outputStructure: "message-modules"`, the `$paraglide` alias, a check of `project.inlang/settings.json` (pack order, plugin version) and `brandSources()` (pass `sources: false` to opt out). The Astro integration calls it by default (`i18n: "auto"`, or `false` to opt out).
- `brandSources()` in `@hmziqrs/brand-core/vite`: writes `brand-sources.css` with an `@source` per kit file the app imports, and warns about kit files its CSS does not cover.
- `@hmziqrs/brand-core/i18n/packs`, `/i18n/locale` (`textDirection`, `endonym`, `matchLocale`), `/i18n/format` (`formatNumber`, `formatDate`, `formatRelativeTime`, `formatBytes`, `formatList`, `compareText`, `foldForSearch` with Arabic folding, `isolate`, and Western digits pinned for Arabic by default through `setNumberingSystem`), `/i18n/plural` (`pluralTemplates`, `pickPlural` for client scripts) and `/i18n/routing` (`localizedPath`, `localizedUrl`, `localizedAlternates` with hreflang, x-default and a self-canonical per locale, `localizedSitemap`, `suggestLocale`, `localeFromPath`, `stripLocale`).
- App setup for localized sites. Svelte: `createI18nHandle` (sets `<html lang dir>` through `%lang%`/`%dir%`), `createLocalizedReroute`, `localizeHref`, `localizedLink` (href plus `data-sveltekit-reload` across locales), `createLocaleSuggest`, `LocaleSuggest`, `brandDirection`, `brandLocale()` and `setBrandLocale()`. Astro: `createI18nMiddleware` (`@hmziqrs/brand-astro/i18n/middleware`). Both kits: `LocaleSwitcher` and `LocalizedHead`. The Svelte and Astro starters serve `/ar`.
- `hmziq-brand i18n` in `@hmziqrs/brand-check` (and `checkI18n()`): checks a project's catalog against the brand packs (pathPattern order, plugin v4, base-locale completeness, missing translations, placeholder and plural parity per variant, overrides of removed keys, `brandkit_*` keys outside `messages/brand/`, region locales brand does not ship, untranslated text, one translation per short term, Arabic punctuation, stale compiled output by content hash). It never writes a file.
- Source rules in `@hmziqrs/brand-check`: `literal-text`, `rtl` (physical direction classes), `intl` (`en-US` and locale-less `Intl`/`toLocale*`), `messages` (barrel and client-script message imports, module-scope calls), `locale-links` (hand-built locale prefixes), `kit-shadow` (local copies of kit primitives) and `sources` (kit files not covered by `@source`). The kit runs the i18n rules on itself in `bun run lint`. `radius-nesting` joins the `hmziq` profile and `hmziq-brand init`: a nested role radius must equal the outer radius minus the container's uniform inset (`rounded-control p-1` → `rounded-control-inner`, `rounded-card`/`rounded-overlay p-1` → `rounded-overlay-inner`, `p-2` → `rounded-card-inner`).
- Storybook locale toolbar (English LTR, Arabic RTL) in the Svelte kit.
- New primitives in both kits: `Banner` (card or bar, floating or inline, icon/title/body/panel/actions, optional dismiss, fade-only motion, `persist` across reloads and tabs, any `data-banner-dismiss` element closes it; core helpers in `@hmziqrs/brand-core/banner`), `Announcement` (the NavBar strip on its own, remembered per `id`), `SectionBlock`, `HeroShell`, `FooterShell` with `FooterBrand` and `FooterBottom`, `RailNav`, `Timeline`, `ListRow`, `WindowChrome`, `CommentList`, `CommentComposer`, `ChannelCard`, `CtaPanel`, `PagerLink` and `NumberedHeading`.
- Svelte app primitives: `FieldRow`, `SettingsBlock`, `SettingsFooter`, `FormFooter`, `InlineConfirm`, `SegmentedMeter`, `PageTabs`, `IconButton` (required label), `Toaster` with `notify.success/error/info/promise`, `AuthField` and `AuthDivider`.
- `ConsentBanner` `mode="notice"` (one acknowledge button that stores every kind as allowed), `icon` and `actions` slots/snippets, `placement`, and reopening with `openConsent(key)` from `@hmziqrs/brand-core/consent`.
- Props and slots: `Notice` actions; `CommentThread` `composer` (false renders a read-only thread); `FileDrop` icon; `CommandPalette` and `DocsSearch` `hotkey` (`false` turns off Cmd/Ctrl+K); `NavBar` (Svelte) start, end and menu snippets; `PricingTier.href` and a per-tier action (Svelte snippet; Astro function as the default slot of `PricingCard`, `PricingCompare` and `PricingPage`); Astro `FaqSection` answer as a function default slot, matching the Svelte `answer` snippet; `PricingPage` actions and after, with optional compare and faq; `AboutPage` lede, note, actions, back, after and `cta`; `PostArticle` `cta`, `relatedContent` and ShareBar props on `share`; `AboutEssay` `workHref`, `labels.authorOn` and linked stack items; `ProductHero` heading and lede overrides; `GlassBand` `headingLevel` and `width`; `PageIntro` actions (Svelte); `NewsletterBand` `newsletter`; Svelte `SiteLayout` `footerContent` and `headContent`; `TopicChips` `itemText`; Astro `Combobox` `options`, `placeholder`, `searchPlaceholder` and `empty`; `family`, `size`, `legalAfter` and `end` on the art footers and `SiteFooter`; `labels` on `SiteFooter` (followRss), `ReleaseLoop`, `MetricTrend` and `PersonCard` (socialOn); `readable` on `NotificationList`; `name` on `SortMenu` and `CollectionToolbar`; `scope` on `BulkActionBar`; `breakpoint` on `RecordSheet`; `wide` width on `AppPage`; `EmptyState` `art="none"`; `ConfirmAction` `returnFocus`; `RecordSheet` `successMessage`; app callbacks `NoResults onClear`, `FilterChip onApply/onRemove`, `SortMenu onSort`, `TablePagination onPage/onPageSize`, `SortableHead onSort`.
- Svelte `Alert` variants `primary`, `secondary`, `info`, `success`, `warning` and `error`, matching Astro; Svelte `Button` variants `foreground`, `info`, `success` and `warning`; Astro `Button` variant `destructive`.
- `recipes.container` (`narrow`, `default`, `wide`) in `@hmziqrs/brand-core/recipes`, used by Container, AppPage, NavBar, PostHeader, CryptoDonate and the live pages.
- `bg-scrim` for overlays; a palette may set `--scrim` (default 50% black).
- `setBrandCn()` in both kits configures the brand text, radius and shadow roles for `cn`.
- `splitAccent(title, accent)` in `@hmziqrs/brand-core/accent`, `searchScore(fields, query, locale)` in `@hmziqrs/brand-core/command-score` and `BRAND_EVENTS` in `@hmziqrs/brand-core/events` (which Astro DOM event pairs with which Svelte callback; Astro `CopyButton` dispatches `brand:copied`, `ConsentBanner` `brand:consent-save`, `CatalogSection` `catalog-pick`).
- `@hmziqrs/brand-svelte` exports `./ui/*`, `./styles/sources.css`, `./styles/variants.css`, `LiveBentoCard`, `MaterialText`, `ConsentKind` and `ConsentLabels`; `@hmziqrs/brand-core/sources.css` covers core class modules.
- `system.css` mirrors directional icons under `dir="rtl"` (lucide arrows, chevrons, panels, undo/redo, reply, log-in/out, and the `cn-rtl-flip` class); opt out with `data-mirror="false"`. Arabic text is never letter-spaced.
- Noto Sans Arabic (`@fontsource-variable/noto-sans-arabic`, Arabic subset only) in both kits: the Astro kit's `fonts.css` loads it, the Svelte starter imports it, and the sans, mono and Doto stacks fall back to it for Arabic glyphs.
- ContactPage, AboutPage, FaqDocument and Toaster in the roster, with stories, gallery anchors and markup fixtures.
- Svelte `Button` accepts `primary` and `error` as aliases of `default` and `destructive`, as the Astro kit does; `IconButton` is exported from the Svelte barrel.
- `CommentList` renders each comment through a custom item (Svelte `item` snippet, Astro default-slot function); `CommentThread` `composer` accepts a snippet (Svelte) or a `composer` slot (Astro); `CommentPost` type in the core props.
- `AppShell` `width` (`default`, `narrow`, `wide`) so the top layout matches `AppPage`.
- Svelte `SiteFooter` `legal` accepts a snippet, and Svelte `SiteLayout` forwards a `legal` snippet, matching Astro's `legal` slot.
- The shared props types declare every callback (`ConsentBannerProps.onsave`, `ThemeToggleProps.onchange`, `NotificationListProps.onread`, `FileDropProps.onfiles`/`onremove`, `CatalogCardProps.onpick`, `SegmentedProps.onvaluechange`, `CopyButtonProps.oncopied`, `CommentThreadProps.onpost`), `BRAND_EVENTS` pairs each with its Astro DOM event and detail, and the Astro `ThemeToggle` dispatches `theme-toggle` with `{ dark }`.
- `hmziq-brand init` adds an `i18n` scope when the project has `project.inlang/settings.json` (`messages`, `locale-links` and `intl` as errors, `rtl` and `literal-text` as warnings), and `hmziq-brand i18n` accepts the brand fonts and each locale's endonym as untranslated-safe.
- `firebaseAnalyticsEnabled` and `firebaseAnalyticsCode` in `@hmziqrs/brand-core/firebase-analytics`: opt-in Firebase Analytics for read-only sites and Storybooks. The script loads Firebase app and analytics from gstatic after idle, disables automatic page views and logs `page_view` on load and history changes. Production builds run it by default and dev stays off unless `PUBLIC_ANALYTICS=true`; `PUBLIC_ANALYTICS=false` turns it off in a production build. The brand site uses it for every page, the Svelte Storybook uses it in the manager frame, and both use the `hmziq-brand` Firebase project.
- The brand site adds Privacy Policy and Terms of Service pages in the footer's Small print column. They use the shared `LegalDocument` block and message labels, and cover the site's Firebase Analytics use, lack of accounts or newsletter, and GitHub/email contact.

### Changed

- **Breaking:** `SiteFooter` and `CalmFooter` no longer render a newsletter form and `SiteFooterProps.newsletter` is removed; `CalmFooter` no longer defaults a footer newsletter on.
  - Migrate: use `NewsletterBand` or a dedicated `/newsletter/` page, and remove `newsletter` props from `SiteFooter`/`CalmFooter` call sites.
- `cn()` in both kits now merges the brand radius and shadow roles by default, so passing `rounded-card-inner`, `rounded-chip`, `rounded-overlay-inner` or `shadow-overlay` replaces the base role instead of silently keeping it. `ProductHero` and `BrandHero` treat `lede` as optional and omit empty paragraph markup, `NewsletterBand` no longer auto-fills its lede from the newsletter note, and `SiteFooter` keeps an explicit `note` or `rss` follow line without rendering a form.
- Radius roles now cover every nested surface: `--radius-chip` (`4px`) for standalone keycaps and thumbnails, `--radius-card-inner` (`6px`) and `--radius-overlay-inner` (`10px`), while `--radius-control-inner` floors at `0px`. Dropdowns, context menus, menubar, command palette, select/combobox, navigation, locale switcher, input groups, sidebar cards, code blocks, release tabs and segmented controls across both kits, stories, templates, starter galleries and the site now step down by their inset. The promo accent toggle uses `Segmented`.
- **Breaking:** brand components need Paraglide JS (`@inlang/paraglide-js` 2.23 or later, or 3.x) and an inlang project that lists the brand packs.
  - Migrate: add `project.inlang/settings.json` with the brand pack paths first, then `./messages/brand/{locale}.json`, then the project's own files; add `brandI18n()` to `vite.config.ts` (Svelte; the Astro integration does it) and the `$paraglide/*` path to `tsconfig.json`. The starters show the full setup, and `hmziq-brand i18n` checks it.
- **Breaking:** `site.strings`, `KitStrings` and `brandStrings()` no longer change any text: components read brand messages and `labels` instead. They are still accepted until 0.4.
  - Migrate: move each override from `site.strings` to the matching `brandkit_*` key in `messages/brand/{locale}.json` (or a `labels` prop on the instance), then remove `strings` from `defineSite()`.
- **Breaking:** registry components import messages, ui items are `registry:ui`, the utils file is `brand-utils.ts` (`$brand/brand-utils`, `#brand/brand-utils.ts`) so it no longer collides with shadcn's `lib/utils.ts`, and the sidebar's `is-mobile` hook is its own item.
  - Migrate: copy registry components again, or rename `src/lib/utils.ts` to `brand-utils.ts` and update its imports.
- **Breaking:** `@solana/web3.js`, `@solana/spl-token`, `buffer`, `uqr`, `three`, `vaul-svelte`, `paneforge` and `embla-carousel-svelte` are optional peers of `@hmziqrs/brand-svelte` (`uqr` and `three` of `@hmziqrs/brand-core` too). The barrel builds without them: `Scene` shows its fallback until `three` is installed. `shiki` stays a dependency because `CodeBlock` highlights during SSR; `svelte-sonner` and `mode-watcher` stay because `Toaster` is in the barrel.
  - Migrate: `bun add @solana/web3.js @solana/spl-token buffer uqr` for CryptoDonate, `three` for scenes, `vaul-svelte` for `ui/drawer`, `paneforge` for `ui/resizable`, `embla-carousel-svelte` for `ui/carousel`. `qrPath(data)` is `qrPath(data, await loadQrEncoder())`.
- **Breaking:** Astro `Button` and `ButtonLink` `variant="default"` is the orange primary look, matching Svelte.
  - Migrate: pass `variant="foreground"` for the old default look. `primary` and `error` still work as aliases of `default` and `destructive`.
- **Breaking:** `slug()` keeps Unicode letters and digits, so Arabic headings get Arabic anchors; it folds only Latin accents. Legal section ids fall back to `section-N` for empty or duplicate slugs.
  - Migrate: pass explicit ids where you link to a non-ASCII heading anchor.
- **Breaking:** `ReleaseDesk`, `ReleaseTimelinePage` and `ReleaseFilters` take the sentinel `kind="all"` (`ALL_KINDS` from `@hmziqrs/brand-core/changelog`) instead of the translated label, and `narrowReleases` takes `ALL_KINDS` instead of `"All"`.
  - Migrate: pass `kind="all"` (or `ALL_KINDS`) instead of `kind="All"`.
- **Breaking:** `renderEmailShell` requires `strings: { reason(siteName), unsubscribe }`, and `emailShellStrings` is gone.
  - Migrate: pass translated strings from your messages.
- **Breaking:** `mountShaderMaterial(root, options)` (`@hmziqrs/brand-core/shaders/mount`) requires `labels`.
  - Migrate: pass `ShaderMountLabels`, or render `ShaderMaterial`, which passes its messages.
- **Breaking:** `ErrorState` no longer reloads the page when the browser comes back online.
  - Migrate: pass `reloadOnline`, or handle `onRetry`/`retry`.
- **Breaking:** `FaqDocument` answers start closed; `open` takes a boolean or entry ids.
  - Migrate: pass `open` (all) or `open={[firstId]}` to keep answers open.
- **Breaking:** `NotificationList` shows "Mark all as read" only with `readable` (Svelte also with `onread`), and rows without `href` are no longer links to `#`.
  - Migrate: pass `readable`.
- **Breaking:** auth inputs get generated ids instead of the fixed `email` and `password` ids.
  - Migrate: select them by `name` or `data-slot`, not `#email`/`#password`.
- **Breaking:** hero roots are `<section>` elements built on `HeroShell`, and `BrandHero`/`ProductHero` set `data-align="start"` where they set `"left"` (the `align="left"` prop still works).
  - Migrate: update CSS that targets `[data-align="left"]`.
- **Breaking:** `Alert` has `role="alert"` only for `destructive` and `error`, and `role="status"` otherwise, in both kits.
  - Migrate: query alerts by `data-slot="alert"` or by role `status` for the calm variants.
- Date, number, list, plural and relative-time formatting takes the page locale everywhere (`MetricTrend`, `TrendChart`, `Calendar`, `RollingNumber`, `LiveNumber`, `UsageMeter`, newsletter wait times and more). `formatDate` and `relativeDate` take a `locale` option (English stays the default); `relativeDate` says "Now" instead of "Just now"; file sizes use `formatBytes`; `faqCount` takes its words as a parameter; `walletError`, `qrLabel` and `sendSteps` take optional word objects. Calendar day labels no longer add English ordinals.
- RTL: about 460 physical classes across both kits are logical (`ms`/`me`, `ps`/`pe`, `start`/`end`, `border-s`/`e`, `rounded-s`/`e`, `text-start`/`end`) or keyed on `data-side`; masks, scrims and directed gradients flip; arrow keys follow reading direction in LineTabs, Questionnaire and the carousel (Embla gets `direction: "rtl"`); code, commands and URLs render LTR; names and versions are isolated with `<bdi>`. The sheet and sidebar `side` prop is unchanged.
- Floating overlays (dialog, alert-dialog, popover, dropdown-menu, select, tooltip, hover-card, context-menu, menubar, navigation-menu, combobox) fade only; sheets and drawers keep their edge slide. The `motion` rule enforces it.
- The kit's own shadcn-svelte `ui` and Astro Starwind components pass the colour and scale-name rules: radii and shadows use role tokens and overlays use `bg-scrim`. Items inside `p-1` containers use `rounded-control-inner`, and colour-mix hovers are `/80` of the theme colour.
- Composites are built on the new primitives: `ConsentBanner` on `Banner` (its props, `data-slot` and stored choices are unchanged); the NavBar announcement on `Announcement` (stored dismissals from earlier versions reset once); sections on `SectionBlock`; heroes on `HeroShell`; art footers and `SiteFooter` on `FooterShell`; Toc, PostContents, DocsNav, FaqPage topics and LegalDocument contents on `RailNav`; ReleaseTimeline and ExperienceRail on `Timeline`; Terminal, Product and Drag windows on `WindowChrome`; CommandPalette, FileDrop, CatalogCard and PersonCard rows on `ListRow`; `CommentThread` on `CommentList` and `CommentComposer`; ContactPage and ContactChannels on `ChannelCard`; FaqPage, AboutPage and PostArticle closing cards on `CtaPanel`; NotFoundPage links on `PagerLink`; legal, FAQ and list numbers on `NumberedHeading` (still zero-padded, now locale-formatted); `UsageMeter` on `SegmentedMeter`; `AppPageHeader` tabs on `PageTabs`; `SettingRow`, `AuthField` and `ConfirmAction` on `FieldRow`; `EmptyState` on `ui/empty`.
- **Breaking:** Svelte `NavBar` collapses to the phone menu below `lg` (was `md`), matching Astro, and honours `size` (`"default"` or `"wide"`) in both kits.
  - Migrate: nothing to do; check 768 to 1023px layouts.
- CommandPalette items with `href` are links in both kits and Enter follows them; CommandPalette and DocsSearch fuzzy-match over Arabic- and Latin-folded text.
- `ThemeToggle` names its action by state when `toLight`/`toDark` (or the matching labels) are given; the Astro toggle keeps `aria-label` and `aria-pressed` in sync.
- `RichText` and `RichBlocks` open only external links in a new tab.
- `DocsSearch` has no outer margin and shows below `md`; LegalDocument shows its updated date with a note and its contents below `lg`; `LegalDocument` `id` and FaqPage closing-card links are optional.
- `SurfaceBento` renders every surface and places tiles by count; `CatalogSection` and `NewsletterBand` headings get per-instance ids.
- Every shared piece spreads extra attributes onto its root and sets a `data-slot` in both kits (Spinner, IconButton, UsageMeter, LiveActivity, LiveNotification, LivePages, Toc, ButtonLink, CopyButton, InlineCode and others gained them); composites carry inner `data-slot`s. `check:parity` enforces it, with an exemption list for head-only and provider pieces.
- `brand contrast` reads `palette.css`, `system.css` and `kit.css` from the same `@hmziqrs/brand-core` it measures with.
- `hmziq-brand check` skips a folder whose own `.gitignore` ignores everything (such as Paraglide's output) when the project is not a git repository.
- Static projects from `new-project` keep the i18n handle and prerender every locale (Svelte prerender entries; Astro i18n fallback routing with `fallbackType: "rewrite"`).

### Deprecated

- `site.strings`, `KitStrings` and `brandStrings()`: no component reads them any more. Put text overrides in `messages/brand/{locale}.json`. They are removed in 0.4.
- `onCopied` on CopyButton, CommandBar and CommandBox (use `oncopied`), and `onValueChange` on Segmented (use `onvaluechange`). The old names work until 0.4.
- Astro `Sidebar` `labels.mobileDescription` (use `labels.description`).

### Fixed

- Landing pages and landing blocks were re-audited against the brand rules: the brand site home, marketing pages, both starter landings, live pages and shared hero/section blocks drop remaining default ledes and filler header copy, localise CTA/announcement/navigation links and canonical/hreflang paths, restore skip-link stacking and `main#main` targets, use shared `OutlineCard`/`Button`/`InlineCode`/`Segmented`/`SectionBlock` composition, fix the duplicate part count, nested containers, anchors, host-accent dark-mode specificity, live widget/carousel/step-demo nested radii, and remove hover-driven transform/opacity/clip-path motion from `SurfaceTile`, `Book`, `DitherName` and promo cards. Starter sites now share a Svelte `defineSite` config for metadata/OG/social parity and fresh-release status; the Svelte starter stops duplicating theme-init and newsletter/CTA literals and the Astro starter no longer emits query strings in canonical URLs. The footer-`newsletter` removal above also closes the footer-form rule gap.
- `NavBar` now draws a subtle per-element text and icon aura (token-based `text-shadow` and `drop-shadow` on nav links, the brand link, ghost buttons and icon toggles; buttons with their own background are left alone) so frosted-glass headers stay readable over light backgrounds and media without a full-width overlay. Nav links use the full foreground colour in both themes (pure black in light, pure white in dark) so the bar stays readable when it sits over light content, and they carry the same brand-ink underline as footer links on hover, focus and the current page; the theme toggle icon uses the same foreground colour and soft hover instead of the old muted grey. The recipe page drops card numbers and the “What I did” blocks and merges the “Have these ready” cards to one text each; step cards show faint animated rings anchored in the bottom-right that start halfway down the card and bleed past its bottom edge; the rings fade in on hover or focus, then run a single colour ripple through the rings after the fade finishes, while the home hero rings use the tall frame so the full fingerprint fits vertically.
- `DitherName` fills every glyph cell and uses the light token only for a sparse texture, so names read as solid orange wordmarks instead of perforated ones; the brand period stays a solid square.
- Heading descriptions are opt-in across shared pages: `FaqPage`, `PricingPage`, `PricingCompare`, `ContactDirect`, `AboutEssay`, `NotFoundPage`, `BlogIndex`, `DocsTitle`, footers and `ReleaseDesk` accept optional ledes or taglines and omit them when absent. The site, starters, example data, docs pages, the `MagazineIndex` shelf and Svelte app pages no longer render filler descriptions after headings.
- Header descriptions are opt-in: `PageHero` accepts an optional `lede`, the promo, media, changelog and stack pages drop filler descriptions, `SectionHead` ledes carry `data-slot="section-head-lede"`, and both starter changelog pages match. `FooterFamily` honors a custom `site.family.title`, footer bottom spacing holds when legal copy is empty, the fixed nav bar stays above promo popups, and the promo previews isolate their stacking contexts.
- `formatDate` and `formatDateParts` keep date-only ISO strings on their date in every time zone, and `formatBytes` uses bytes below 1 KB instead of fractions of a kilobyte.
- Astro `FooterShell`, the art footers and `SiteFooter` show the credit separator only when legal copy is present.
- `ConfirmAction` `returnFocus` consistently accepts a boolean, selector or element: `true` returns to the opener, `false` leaves focus alone.
- Astro `ConsentBanner` respects stored consent even when `open` is passed; `ErrorState` compact renders its default description; `RichBlocks` ordered-list numbers use locale formatting through `NumberedHeading`; `brandkit_common_delete` is back in the common pack.
- `hmziq-brand i18n` catches bare `paraglideVitePlugin` configs beside `brandI18n`, unresolvable `plugin-message-format` modules, numeric counts in non-English messages and untranslated project messages.
- `SettingRow` keeps long descriptions readable: actions align to the end, button labels wrap, the status row has a gap, and the retry button shows only with `onRetry`.
- Long words and URLs no longer overflow Hero, SectionHead, StatusPanel, DotFooter, PostCard, DocsTitle, DocsPager, CatalogCard, StatCard, CommandPalette, DetailList, AppPageHeader, NotificationList, TerminalWindow, Notice, ConsentBanner and FieldRow at 320px; Segmented scrolls instead of spilling out of its border; the type recipes wrap anywhere.
- Svelte `{#each}` blocks are keyed by identity, not display text.
- Accent titles keep the text after the accent, and a missing accent no longer truncates the title.
- The Astro release list rebuilds "Show all N changes" and "Open N older releases" with the right plural after a filter.
- The Switch thumb moves the right way under `dir="rtl"`; calendar arrows no longer flip twice; select item padding and check position are logical; tooltips stay closed on touch-only devices.
- Floating Banner and ConsentBanner with `placement="end"` sit on the end side from `sm` up.
- Toast close buttons and the password eye button have accessible names, and password text no longer runs under the eye button.
- ConfirmAction emphasises the typed word again, and FileDrop its prompt.
- `PostHeader` renders `back`; Svelte `SiteLayout` passes `path` to `SiteHead` (canonical and og:url per page); Astro `SiteLayout` sets `<html lang dir>` from the request locale; Astro `SiteFooter` accepts `slot="legal"` and `slot="legal-after"` and keeps its legal text when the slot is empty.
- `ErrorState` compact renders its description; `NoResults` shows the clear button only with `clearHref` or `onClear`; `FilterChip` Apply is `type="button"`.
- Apps that import the `@hmziqrs/brand-svelte` barrel build without `three` installed.
- Registry ui items install into the ui alias, not `ui/ui/`.
- Astro static builds no longer warn about `Astro.request.headers` from the i18n middleware.
- `brandSources` writes an empty file when the app imports no kit file, and `tokens.json` font stacks collapse CSS whitespace.
- Svelte `SiteHead` no longer points the canonical and `og:url` of every page at `/` when no `pathname`, `url` or `canonical` is given.
- `SurfaceBento` places any number of surfaces, with or without the card, with no empty cell; `NewsletterBand` shows subscribe and RSS actions when `form` is set without `site.newsletter`; `FooterBottom` legal text, `StatTile` values and labels, and `Notice` wrap long words.
- A `LegalSection` whose title slugs to nothing gets `section-<n>` instead of a shared `l-` id; the `AppShell` top layout header shares the content's edge on wide screens.
- `Tag`, `KindTag`, `Kbd` and `Badge` isolate their text (`unicode-bidi: isolate`), `FileDrop` isolates file names inside its sentences, and `Slider` puts value 0 at the inline start under `dir="rtl"` in both kits.
- `CopyButton` `oncopied` receives the copied text.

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
