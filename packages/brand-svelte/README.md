# @hmziqrs/brand-svelte

The hmziq brand kit for SvelteKit: the brand pieces, the
site blocks and the content pieces, on [shadcn-svelte](https://shadcn-svelte.com).
First ported from the React design lab (`apps/lab`, deleted after the port on
2026-10-09). This kit and its Storybook are the reference now. Built for npm as
`@hmziqrs/brand-svelte`; the registry still ships alongside it.

## Install from npm

```sh
bun add @hmziqrs/brand-svelte @hmziqrs/brand-core
```

The kit lists Tailwind 4 as a peer dependency, so install it in the app too. Then
import the framework CSS, the theme and the kit's sources in the app stylesheet, in
this order:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@hmziqrs/brand-core/theme.css";
@import "@hmziqrs/brand-svelte/styles/sources.css";
```

Import the pieces from their own paths, for example
`import { Button } from "@hmziqrs/brand-svelte/ui/button";`.

## Layout

```text
src/lib/
├── index.ts            the kit's exports (the barrel)
├── site.ts             the site config: defaults for the pieces, props win
├── brand-utils.ts      cn(), styleText() and the shared prop helpers
├── ui/                 shadcn-svelte stock, with the brand's changes (below)
├── components/         brand pieces + their .stories.svelte; donate/ is the crypto donate card
├── blocks/
│   ├── site/           site blocks, SiteHead and SiteLayout
│   ├── sections/       heroes, feature sections and footers
│   ├── content/        content-page blocks
│   ├── app/            app blocks; state.svelte.ts holds the shared state helpers
│   ├── live/           the /live demos and pages
│   ├── saas/           app window and person blocks
│   ├── showcase/       the showcase block and its trend chart
│   └── micro/          Storybook stories for the small pieces (controls, data, feedback, inputs, media, surfaces)
├── templates/          whole pages built from the blocks (groundwork-board, system-overview, ...)
├── tweakers/           Storybook tweakers (lattice, ring, logo, carbon, material text, shader studio); saved.ts stores their settings
├── docs/               the kit's own docs pages in Storybook (brand kit, colors, typography, icons, ...)
├── hooks/              Svelte hooks: IsMobile and the page mode
└── styles/             kit.css, the stylesheet the shadcn-svelte CLI edits (never theme.css); typeset.css
```

- Kit files import each other through the `$brand` alias (components.json
  aliases point at `$brand/…`). Inside this repo it resolves to
  `packages/brand-svelte/src/lib`; a project the kit is copied into points it
  at `src/lib/brand`.
- Colors come only from core's `theme.css`. `src/lib/styles/kit.css` loads the
  framework CSS (`tailwindcss`, `tw-animate-css`, `shadcn-svelte/tailwind.css`)
  and nothing else: the color variables `shadcn-svelte init` writes into it are
  deleted again after every init, and the app stylesheet loads the theme next
  to it — framework CSS **first**, then `@hmziqrs/brand-core/theme.css`, or
  Tailwind's `@theme inline` utilities don't pick the tokens up.
- Framework-free logic (tones, rings, the logo recipe, scroll spy, the code
  theme, the scenes) is imported from `@hmziqrs/brand-core`, never copied.
- Svelte 5 only: runes, snippets, callback props. `children` is a snippet,
  `render` props become snippets or an `href`, and style objects are turned
  into text with `styleText()` at the DOM edge.
- No `$app/*` imports. The page owns routing; the components stay previewable
  in Storybook. Blocks never read the URL or navigate by themselves.

## Storybook

`bun run storybook` (port 6007). Stories are `*.stories.svelte` files next to each
component, written with [addon-svelte-csf](https://github.com/storybookjs/addon-svelte-csf)
(`defineMeta` + `<Story>`), one file per piece, with the piece's own states.
The manager theme (`.storybook/brand-theme.ts`) and the fonts and heads in
`.storybook/` set the look.

Two things to know when writing stories:

- A story that composes markup itself needs `asChild` on `<Story>`. Without it,
  the children are passed to the meta component as its `children` snippet, and
  the piece wraps itself in itself.
- Nothing may sit between `<pre>` and `<code>` (see `code-block.svelte`):
  inside a pre, whitespace renders.

## The brand's changes to stock shadcn-svelte

The brand's changes to stock shadcn/ui
apply here too. Comparing the React lab's `ui` folder against a fresh
`shadcn add --base base --preset vega` of each one (checked 2026-10-01, while
the lab still existed), the brand changes exactly two things, and both are
applied to the copies in `ui/`:

| Change                                                      | Why                                                                                               | Where                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------- |
| `active:not-aria-[haspopup]:translate-y-px` removed         | The brand rule: nothing moves on hover, press or focus                                            | `ui/button/button.svelte` |
| `data-variant={variant}` added next to `data-slot="button"` | `theme.css` keeps outline buttons unfilled through `[data-slot="button"][data-variant="outline"]` | `ui/button/button.svelte` |

Everything else in the checked `button.tsx`, `card.tsx`, `alert.tsx`,
`table.tsx`, `tooltip.tsx` and `input-group.tsx` is stock base-vega, and so are
the shadcn-svelte copies here (the Vega preset ships the same variants,
including the soft `destructive` fill and the `xs` / `icon-xs` / `icon-sm` /
`icon-lg` sizes).

**The CLI overwrites.** `shadcn-svelte add` reinstalls a component's
dependencies too, so adding anything that needs `button` (sidebar, sheet,
command, …) reverts the two button changes above. Re-apply them, and run
`bun run check:motion`, after every `add`.

Two more kit-side rules for stock components:

- Every Lucide icon the kit renders carries the `lucide` class
  (`<Copy class="lucide" />`), because `@lucide/svelte` only adds `lucide-icon`
  and `theme.css` sets the brand stroke width through `.lucide`. That includes
  the icons inside the stock components themselves (`checkbox`'s check,
  `select`'s chevrons, …): add the class where the library doesn't.
- `ui/` is exempt from `bun run check:colors` (it ships as shadcn-svelte wrote
  it) but not from `bun run check:motion`: nothing moves, whoever wrote it.

### The app-blocks stock set

The app blocks pulled in more stock components — sidebar, breadcrumb,
dropdown-menu, avatar, sheet, alert-dialog, popover, command, checkbox,
radio-group, switch, select, input-otp, sonner, skeleton, separator — plus the
`Combobox` the docs leave to each project, built here from Popover and Command
in `ui/combobox/`. Changes applied to those copies beyond the two above:

| Change                                                               | Why                                       | Where                                                    |
| -------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| `lucide` class on every rendered icon                                | The brand stroke width (rule 5 above)     | 19 stock files                                           |
| `motion-reduce:animate-none` beside `animate-pulse` / `animate-spin` | Loading animations respect reduced motion | `ui/skeleton/skeleton.svelte`, `ui/sonner/sonner.svelte` |

`svelte-sonner` and `mode-watcher` (under the Toaster) are runtime
dependencies, and both Vite configs keep them in `ssr.noExternal` next to
`bits-ui`: they ship `.svelte` files.

## Checks

- `bun run check` (in the kit) runs svelte-check over the kit and its stories.
- `bun run check:a11y` (in the kit, with `bun run storybook` already running) runs
  axe over every story. The two page-scope rules (`landmark-one-main`,
  `page-has-heading-one`) are off in the preview config: a story is a
  component in an iframe, not a page, and nothing else is turned off.
- `bun run check:parity` (repo root) keeps the roster, the stories and the
  registries in step; `bun run compare <piece>` shoots a piece's Svelte story and its
  Astro gallery entry in light and dark, at 360px and 1280px, into `compare/`.

## Shaders

For fixed page decoration, use `rendering="image"`. It renders a responsive,
cacheable poster with no canvas, shader compilation, or WebGPU device.
`rendering="live"` renders the current recipe; `animated` enables playback
with a pause button. The default remains live for compatibility with studio
previews. Both paths need a height or aspect ratio.

```svelte
<script lang="ts">
  import ShaderMaterial from "$brand/components/shader-material.svelte";
</script>

<ShaderMaterial rendering="image" preset="oxide-bloom" class="aspect-[8/5] w-full" />
<ShaderMaterial rendering="live" preset="liquid-ink" animated class="aspect-[8/5] w-full" />
```

Live previews initialize near the viewport, then pause offscreen, in hidden
tabs, and for reduced motion. `loading="eager"` initializes immediately.
For an important hero image, use `loading="eager" fetchpriority="high"`; leave
below-the-fold images lazy and provide `sizes` for their actual slot width.

Pass `recipe={document.recipe}` for a studio export. `time` selects a still
frame; `output` selects surface (0), height (1), normal (2), or pigment (3).
Use a matching exported `poster` for custom seeds/palettes: the default
factory image cannot reproduce edits. `posterSrcset` supports responsive
custom posters. Images remain usable without WebGPU or JavaScript.

`transparent`, `opacity`, and `blend` control CSS compositing of the visual
layer. Text and pause controls stay opaque. These options do not add alpha to
the shader or PNG export: the supplied materials are opaque. Keep animation
controls visible; `controls={false}` suits decorative stills.

Svelte exposes `onstatus`, `ontime`, and `bind:exportPng`. The Astro adapter
emits bubbling `shader:status` / `shader:time` events and exposes `exportPng`
on the mounted root element while its live renderer is ready.

Storybook includes `Custom/Shaders` and `Tweakers/Shader studio`. Static
stories create no GPU devices; a live preview uses one field.

Framework-free recipes and uniforms live in `@hmziqrs/brand-core/shaders/catalog`.
`/shaders/posters` is the Vite asset URL module used by both kits; it serves
separate 480/960px WebPs. `/shaders/renderer` loads only for a live preview;
`/shaders/source` provides WGSL. A raw PNG example is also included.
The legacy `/shaders` export retains embedded previews for compatibility;
kit components and the studio use cacheable poster assets instead.

`@hmziqrs/brand-core/shaders` is the shader source of truth: recipes, WGSL,
uniforms, and poster assets all live there. Core tests compare all recipes,
uniforms, and generated poster hashes. The `hmziq-shader-pack/` folder the port
started from was removed after the port; its git history is the record.

## Glass

`Glass` is a frosted surface (`glass.css` in core): `frost` for text, `smoke`
for long text over busy pictures, `tint` in orange, `clear` for labels and
controls only. It needs a real picture behind it: the rings or a shader
image, never a soft gradient. Reduced transparency gets a solid card.

```svelte
<section class="relative isolate">
  <ShaderMaterial rendering="image" preset="copper-sweep" controls={false} class="absolute inset-0 -z-10" />
  <Glass variant="smoke" class="p-8">…</Glass>
</section>
```

Materials (shader images in the brand's palette; `brandMaterials` and
`materialFor(seed)` in `@hmziqrs/brand-core/shaders/materials` pick one by
name; `materials.css` keeps metal drawn into shapes readable in both modes):
`MaterialCard` (words on a smoke-glass panel over the material; the
material is a surface, never a picture), `MaterialStage` (a product
screen or code on metal). Code has
no fill of its own: on a material, give `CodeBlock` `bg-background`.

Rings: `HorizonRings`, `StatusRing`. Glass: `CommandPalette` (⌘K, glass,
actions panel). Layout: `Bento` + `BentoTile`. Motion that answers data or a
mode, never hover: `RollingNumber`, `ThemeToggle` (view-transition reveal).

Pages and navigation: `NavBar` (the default header: bar, floating,
centered; hover menus with a line per page; a closable shader-poster
announcement; a full-width phone menu panel under the header; also in the Astro kit), `SiteFooter` (columns, simple, minimal, over an optional `stage`;
also in the Astro kit), `LineTabs`, `PersonCard`, `CommentThread`, `NotificationList`,
`FileDrop`, `ConsentBanner` (also in the Astro kit).
`System/Overview` in Storybook lists every piece by what it's for.

`LineTabs`, `PersonCard`, `CommentThread`, `NotificationList` and `FileDrop` are
also in the Astro kit now: the Astro gallery shows them (roster: `astro` set).

Heroes (also in the Astro kit): `ProductHero` (one tool: words, an install
command and the product working, split or centered), `BrandHero` (a studio
or lab: one big statement, left or centered, optional smoke panel) and
`PersonalHero` (a person: a dot-matrix or plain name, role, line, buttons,
icon links). Each puts a full-width `stage` behind its contents, which sit in
the wide Container, with a reading layer of the page color behind the words.
Stages: `MaterialWash` (a still material under a veil), `MaterialGrid` (a
live material under a veil of cells the cursor opens: oxide-bloom at 0.8 in
dark, copper at 0.95 with oxide stains in light), `DiagonalHatch` (corner or
frame), `RingField`, `SceneStage`. Parts: `ProductWindow` (frosted glass,
optional title bar), `DotName`, `ResolveTitle`, `AccentTitle`. The hero's
section is the `data-pointer-host` the fields follow; every field is still
for reduced motion, and the framework-free halves live in
`@hmziqrs/brand-core/motion/*`.

Footers (also in the Astro kit), each on the wide Container: `SiteFooter`
with a `stage` (`WashGlow`: the hero's material faded almost to the page,
drifting, brighter around the cursor), `MaterialFooter` (always dark over a
blurred copper material, a closing line and a dithered name), `DotFooter`
(the name as a dot matrix), `GlyphFooter` (the name in ■ □ ○ ◎ glyphs),
`HeatFooter` (an install command, then an oxide dither field with the name
standing in it), `VoxelFooter` (a voxel ridge carrying the last call to
install), `HatchFooter` (the hatch frame around a dot name) and `CalmFooter`
(an email box over a faint hatch, for reading). They share `FooterColumns`
(sentence-case labels from `type.label`, optional tags), `FooterFamily` (the "More from hmziq"
row) and `FooterSocials` (logo icon links), and the fields `PixelName`,
`HeatField`, `FitWordmark`, `DitherName`, `VoxelField` and `WashGlow`, whose
framework-free halves live in `@hmziqrs/brand-core/motion/*` too.

Feature sections (also in the Astro kit), the parts between a hero and a
footer, each on the wide Container: `SectionHead` (a big title with an optional oxide phrase and a lede;
split, stack or center, lg or the md head of a part), `StepsSection` (numbered `StepCards`, each step's demo
a snippet), `PictureSection` (a `PictureGrid` of `PictureCard`s: one card
anatomy, a `LineArt` drawing that follows the cursor with a Tag on it, then the
title, dek and meta; optional filter pills), `SurfaceBento` (four
`SurfaceTile`s, each an `AppMock` on its material, beside one oxide card),
`ProjectsSection` (`ProjectRows`: a sticky rail of Marks beside one row per
project, its terminal on its material) and `CatalogSection` (a mega title with
a dot-face word, then `CatalogCard`s you pick from). Beside them: `FlowSteps`
(a flowchart with running wires, a content snippet per step), `GlassBand` (a
frosted panel on a drifting material band), `StatTile` (a big number on an
oxide or outline card, with a dot-face flavour) and `ReleaseLoop` (the release
as a loop you can steer, driving the installers beside it). Material is only
ever a surface behind a product or a band behind glass; pictures are line
drawings or real UI. The framework-free halves (`line-art`, `flow-wires`,
`release-loop`) live in `@hmziqrs/brand-core/motion/*`. Nothing moves on hover:
the cards change color, while drawings, tilts and materials follow the
cursor's position, and all of it holds still for reduced motion.

Blog pages (also in the Astro kit), three blocks in `blocks/content/` on the
wide Container: `MagazineIndex` (a blog's front page: a display
title, the post to start with beside its drawing, the latest as picture cards
at two sizes with topic chips that filter them, the ones further back as
numbered `PostList` rows that float a post's drawing, and `TopicCards` that
filter too), `PostArticle` (the post page: `PostHeader`'s wide layout with the
post's drawing as the cover, `PostContents`' sticky rail, the reading column
with a TL;DR `SummaryBox`, paragraphs, lists, code and links out, one line on
`PullQuote`'s oxide card, the `ShareBar`, a `Byline` with its links, then
related posts) and `BlogIndex` (a product's blog: `PageIntro`, `SearchBox`
and toned `TopicChips` over the `PostList`). A post's picture is one of
`LineArt`'s eight post drawings (laptop, request, modules, plan, queue, tools,
pipeline, endpoints), which keep a 1.25px line at any size; a post card is a
`PictureCard` with a `head` snippet (the post's `PostMeta`), at md,
lg or xl, xl split beside its drawing, and a post without a drawing gets the
same card wearing the thin ring itself. The contents links are plain `#id`
links; an app whose router owns the hash catches them itself.

Changelog pages (also in the Astro kit), two blocks in `blocks/content/` on
the wide Container: `ReleaseDesk` (the `ProductHero` on the site's material
with the latest release in a `DragWindow`, a frosted window you drag by its
title bar inside the hero, then each release's `ReleaseHead` sticky in a
column beside its title and `ReleaseNotes`) and `ReleaseTimelinePage` (the
page intro with the latest release, `BigNumbers`, `ReleaseFilters` (search,
one chip per kind in its `KindTag` color, open all), then `ReleaseTimeline`'s
`rail`: thin rings, the latest filled, a line that fills with oxide down to
where you read, each release a `PastReleases` with its picture kept beside it
in a `ReleasePicture`). The first `open` releases show every change; the rest
fold to their first. A change keeps its **bold** lead, `code`, links and
nested lines; `spots` link a change to the part of its picture it names, and
the picture comes in as a snippet that binds the shared `SpotState`
(`spot.current`), so a product's own sketch lights with its changes. The
filter, the dates and the change marks are core's `changelog` module.

Pricing pages (also in the Astro kit), `PricingPage` in `blocks/site/`: the
`DotField` hero (dots that swell, push and heat under the cursor; its canvas
logic is core's `motion/dot-field`) with a billing switch, a row of
`PricingCard`s, `PricingCompare` and `FaqSection`. The switch is any list of
modes (monthly, yearly, lifetime; or a commitment): every `PricingTier` carries
its `amount`, `unit`, `short` and `note` per mode, and the cards and the
compare table's plan headers follow it. `PricingCompare` keeps its plan row
sticky under `--pricing-top`, tints the column under the cursor, hides the
rows that don't differ on "Only show differences", and on a phone shows one
plan at a time. Example prices live in the stories and in the
studio, never in the pieces.

Docs reference page (also in the Astro kit), `DocsReference` in
`blocks/content/`: a product's whole docs in three columns. It
takes a `DocsSiteData` (core's `docs-reference` types: a menu, pages of blocks
in reading order, the start page) and renders the blocks with the kit's own
pieces through `DocsBlocks` (`CodeBlock`, `Notice`, `DataTable`, `Bullets`,
`InstallBlock`), the menu through `DocsNav`, the title with `DocsTitle thin`.
The menu, the pager and links between pages switch pages in place
(`<here>#~<key>`, core's `docsLinker` rewrites `/docs/...` links), the search
filters the menu and the contents rail follows the page. The site's words live
in the studio and the stories, never in the pieces.

Company pages (also in the Astro kit), `ContactDirect` and `AboutEssay` in
`blocks/site/`. The `Book` is a closed 3D book whose tilt toward a mouse
(never touch, never reduced motion) is core's `motion/book` pose, not hover
movement; a click or tap turns it over. `BookSteps` puts steps beside it and
changes it per step. `ContactChannels` has a `cards` variant (one card each,
`oxide` for the first), `CommitmentCards` is the numbered cards with the first
in oxide, `ExperienceRail` is a career as a line of years. `--company-top`
is the height of a sticky header the sticky titles sit under.

Pages (also in the Astro kit): `NotFoundPage`, `LegalPage` and `FaqPage` in
`blocks/content/`, `CvPage` in `blocks/site/`. Each takes its
words as one data object (core's `not-found-page`, `legal-page`, `faq-search`
and `cv-page` types). The Labs page has no block of its own: it is
`PictureGrid` with `LineArt` drawings. `NotFoundPage` draws the status in
`DotName`, which scatters and heats under the cursor. `LegalPage` switches
documents under `LineTabs` and its "other document" button, with numbered
`Toc` contents and a sticky closing rail. `FaqPage` narrows its questions with
core's `faqMatches`, opens what matches and keeps topic contents beside them;
answers are `RichBlocks` (paragraphs, lists, code, caps notes, definitions;
`RichText` sets `**bold**`, `code` and links). `CvPage` sets the career on
`ReleaseTimeline`'s rail and prints black on white with the chrome hidden.
`--pages-top` is the height of a sticky header the sticky columns sit under.

## Registry

`registry.json` is generated, never hand-edited: `bun run registry:generate`
(scripts/generate-registries.ts + scripts/registry-lib.ts) builds it from
the pieces roster and the kit's source tree — one item per roster piece
(named by its `svelteItem` in `packages/brand-roster/pieces.json`), one per vendored stock
folder (`ui-*`), plus `utils`, a `kit` item that depends on everything, and a
catch-all per blocks folder the roster doesn't list yet. `bun run check:parity`
fails when a roster piece has no registry item; `bun run registry:build` writes
the Pages layout (`r/svelte/`, `r/astro/`, `theme.css`) the workflow deploys.

## Live components

`LiveBentoCard` cycles through images, text, and moving materials inside a
Bento tile. `/live` shows four treatments. Pass your own scenes, or use
`showcase`, `words`, `materials`, or `gallery`. Pause, scene selection,
offscreen suspension, and reduced motion are built in.

`LiveWidget` fills a Bento media slot with downloads, builds, active previews,
file sync, or presence. `LiveActivity` expands a task; `LiveNotification`
keeps its status nearby. Demos run automatically with pause, replay,
and reduced-motion support. Pass a snapshot to render your own data.
Both starters expose `/live`, `/live/product`, `/live/workspace`, and
`/live/studio`.

## Material text

`Tweakers/Material text` tunes selectable lettering filled with any kit material. It uses the shared tweaker controls, saves settings locally, and exports a JSON look for `MaterialText`.

```svelte
<MaterialText look={settings.materialText} paused={false} />
```
