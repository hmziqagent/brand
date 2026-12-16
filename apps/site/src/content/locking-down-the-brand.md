---
title: "Locking Down a Design System with Lints, Not Prose"
description: "How we shrank a sprawling Tailwind palette, 832 KB of markdown docs, 132 changesets, and 207 KB of code comments into one enforced design language — and proved it with two blinded A/B/C ablations."
date: "2026-12-06"
---

# Locking Down a Design System with Lints, Not Prose

After three months of building the `hmziq` brand system across a shared core (`@hmziqrs/brand-core`), two component kits (Svelte 5 + Astro), two starter boilerplates, a website, and eight family projects, the same problem kept coming back: **design drift**.

Every new page or AI agent session still had too many degrees of freedom. Someone would combine `text-4xl` with `leading-[1.02]` and `tracking-[-0.04em]`, pick `rounded-lg` on one card and `rounded-2xl` on another, drop a custom `shadow-[0_30px_80px_...]` on a window frame, or reach for `p-5` and `gap-10` next to `p-4` and `gap-8`. Meanwhile, the repo had accumulated **832 KB of markdown docs**, **132 tracked `.changeset/*.md` files**, **207 KB of code comments**, and a **9 KB `AGENTS.md`** that agents routinely ignored or forgot mid-session.

This write-up documents the complete overhaul: how we replaced soft prose rules with a closed CSS token set, compiler-backed Tailwind v4 linters, real-browser visual verification, and **two blinded A/B/C ablation evals** that proved empirically what actually earns its context window.

---

## 1. The Harness

Instead of doing everything in one bloated chat session, we ran a strict **orchestration-only main thread** driving interactive, watchable sub-agents through **`herdr-core` (`hc`)**:

- **Orchestrator (main thread):** planned phases, verified sub-agent plans against the real codebase, sent findings back for re-verification, steered blocked terminals in real time, and ran final gates.
- **Interactive sub-agents via `hc`:** Claude Code Opus (`claude --model opus --dangerously-skip-permissions`) for planning, re-verification, architecture, visual auditing, linter engineering, and blinded judging; Claude Code Sonnet (`claude --model sonnet --dangerously-skip-permissions`) for isolated ablation replicates; and OpenCode `DeepSeek V4.1 Flash [max]` (`opencode-go/deepseek-v4.1-flash#max`) for high-volume mechanical lint refactors (clearing 352 oxlint warnings without burning Opus tokens). Every agent ran interactively inside `hc` (watchable and steerable).
- **Browser verification:** `agent-browser` (headless Chromium) capturing light/dark screenshots at `1440×900` and `390×844` plus `getComputedStyle` sweeps across Storybook, `astro-app`, `svelte-app`, and `apps/site`.
- **Toolchain:** Bun only (`bun`, `bun run`, `bunx`), `oxlint`, `@hmziqrs/brand-check`, Tailwind v4 compiler API, `svelte-check`, `astro check`, and `tsc`.

---

## 2. The Prompts That Triggered Each Phase

These were the exact turning-point prompts that shaped the architecture:

1. **Naming the real goal (zero drift):**
   > _"One simple goal. Have one design experience on all of my projects — same consistency that includes radius for all of the things, buttons, cards, subcards, inputs, text. Font size, font weight, not spaghetti of everything including colors, font weight, font size, line spacing, line heights. Margin, padding, gaps, height and width based spacing."_
2. **Orchestration discipline (plan → verify → re-verify → execute):**
   > _"From now on use `herdr-core` to spawn Claude Code Opus (`--dangerously-skip-permissions`) as your sub-agents. Use main thread as orchestration only. Plan out the complete goal using a sub-agent, verify it in the main thread, re-verify your verification using the sub-agent, and then implement until 100% is done."_
3. **Lints over context window:**
   > _"Enforce Tailwind linters so in the future we will never go out of scope and use unauthorized CSS tokens. This is much better than context window — we run lints, we get errors instead of reading AGENTS.md and forgetting it."_
4. **Empirical ablation of docs & instructions:**
   > _"Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window."_
5. **Empirical ablation of code comments:**
   > _"What about the ablation for importance of comments? And use proper `hc` Claude sub-agents instead of `claude -p`."_

---

## 3. Shrinking CSS Tokens to One Closed System

Before touching a single file, a read-only blast-radius scan measured every utility in the repo (**2,558** type elements, **1,241** radii, **142** shadows, **7,102** spacing classes) and ran Tailwind v4.3.3 compile experiments. Three findings shaped the entire design:

- `--spacing: initial` cannot be used in CSS: it breaks `w-*`/`h-*`/`size-*`, `shadcn/tailwind.css` (34 `var(--spacing)` uses), and `tw-animate-css` (16 uses). Spacing must be enforced by lint.
- Removing default Tailwind scales (`--text-*: initial`, `--radius-*: initial`) fails silently (elements render unstyled with no build error), collides with `--text-color-*`, and still allows arbitrary values like `text-[13px]`.
- **Aliasing beats editing stock UI:** mapping `--radius-xs..4xl` and `--shadow-2xs..2xl` onto our semantic roles in `packages/brand-core/theme.css` immediately snaps all 116 CLI-managed shadcn-svelte and Starwind files onto the brand system without fighting future CLI re-adds.

### The Locked Token Set

| Dimension                         | Locked vocabulary                                                                                                                                                                                                                                                                | Enforcement                                                                                                                                                                                                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Type (13 styles)**              | `text-xs`, `text-sm`, `text-code`, `text-base`, `text-body`, `text-lg`, `text-lede`, `text-xl`, `text-section`, `text-headline`, `text-title`, `text-figure`, `text-display`                                                                                                     | Size + line-height + letter-spacing bundled. Weights locked to `font-normal`, `font-medium`, `font-semibold` (light/dark optical weights preserved). `leading-*` banned except `leading-none` on glyph boxes; `tracking-*` banned outside logo drawings. `em`/`cqw`/`pt`/`%` recipe geometry allowlisted. |
| **Corner radius (roles + inner)** | `rounded-button` (`8px`), `rounded-control` (`8px`), `rounded-control-inner` (`4px`), `rounded-chip` (`4px`), `rounded-card` (`14px`), `rounded-card-inner` (`6px`), `rounded-overlay` (`14px`), `rounded-overlay-inner` (`10px`), `rounded-pill`/`rounded-full`, `rounded-none` | Legacy `--radius-xs..4xl` aliased in `theme.css` (`@theme inline`) for stock UI; banned outside stock via `scale-names`. Inner roles are concentric: outer radius minus the container inset. Bare `rounded` banned everywhere.                                                                            |
| **Shadow (3 levels)**             | `shadow-none`, `shadow-raised`, `shadow-overlay`                                                                                                                                                                                                                                 | Legacy `--shadow` / `--shadow-2xs..2xl` aliased in `theme.css` (`@theme static`). Arbitrary `shadow-[...]` banned everywhere.                                                                                                                                                                             |
| **Spacing (11 steps)**            | `0, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32` (`0px` to `128px`)                                                                                                                                                                                                                         | Single tie-break rule: off-steps round up (`5→6`, `7→8`, `10→12`, `14→16`, `20→24`, `28→32`). Padding `px` banned; margin `-px`/`px` allowed for border overlap.                                                                                                                                          |

### Migration Results

Using a one-off migration codemod (`scripts/codemods/token-roles.ts`, removed after the migration) plus manual review passes on Svelte and Astro twins together:

- **`check:scale` findings:** `2,564` across `459` files → **`0`** (`check-scale: ok`).
- **Scope migrated:** `478` files (`+2,210 / -2,086`), registries regenerated (`319` Svelte / `211` Astro), asset manifests synced, `179/179` markup parity pieces matching.

---

## 4. Real-Browser Visual Audit (7/10 → 10/10)

Passing lint and markup checks wasn't enough. We ran an Opus visual auditor in headless Chromium (`agent-browser`) across Storybook, `astro-app`, `svelte-app`, and `apps/site` in light and dark modes at `1440×900` and `390×844`.

It scored the first pass **7/10** — confirming that cards (`14px`, `p-6`), buttons (`8px`, `h-8`/`h-10`, `shadow-raised` on outline), `CodeBlock`/`Terminal` (`14px/1.7` `text-code`), and `15/17` `/pricing` elements were pixel-identical across Svelte and Astro — while catching real regressions that static checks missed:

1. **P0 — `SiteFooter` signature wordmark clipped and inflated to `709px`:** removing `leading-[0.74] tracking-[-0.05em]` caused `cn()`'s `text-[33cqw]` to wipe `Wordmark`'s `leading-none`, falling back to `1.5` line-height and overflowing `"example"` to `"examp"`. Fixed by restoring logo leading/tracking with the logo ignore directive and adding `signatureSize(name)` in `packages/brand-core/src/recipes.ts` (`box` down from `709px` → `392px`, `scrollWidth === clientWidth`).
2. **P1 — `--shadow-overlay` vanished in dark mode:** `rgb(0 0 0 / 0.1)` was invisible on `oklch(0.08)` dark pages, leaving `AppMock`, `ProductWindow`, `DragWindow`, and `Terminal` flat. Fixed in one token (`--elevation-overlay` with deep `0.6` black shadow + subtle white rim on `:root.dark`) and unified modal backdrops to `bg-black/50`.
3. **P1 — Split overlay radii and shadows:** dialogs rendered `14px` with no shadow while menus/popovers rendered `8px` with `shadow-overlay`. Unified every overlay surface across both kits (`dialog`, `alert-dialog`, `command-dialog`, `dropdown`, `select`, `popover`, `context-menu`, `menubar`, `hover-card`, `nav-menu`, and Starwind twins) to `rounded-overlay` (`14px`) + `shadow-overlay` + `outline-none`.
4. **P2/P3 parity & polish:** aligned Svelte `HeatFooter`/`DotFooter` legal rows from `font-mono text-xs` to Astro's `text-sm` sans; added missing `rounded-r-control` to `FilterChip`'s clear button; fixed `footer-socials.svelte` duplicate-key Storybook crash; added `--yellow-fill` so light-mode traffic lights read amber instead of muddy olive; aligned `svelte-app` and `astro-app` nav/toggle/socials 1:1.
5. **Live `/tokens/#size` page:** removed module-load memoization in `apps/site/src/lib/type-usage.ts` so dev requests recompute live and added Corners, Shadows, and Spacing swatches. Live verification: **13/13** type styles, **3/3** weights, **3/3** families, **5/5** corners, **3/3** shadows, **11/11** spacing steps — **0 off**.

After re-verifying every screenshot in Chromium, visual consistency hit **10/10**.

---

## 5. Deterministic Tailwind & CSS Linting (Replacing Context Memory)

To make sure no human or AI agent ever drifts again, we moved enforcement out of prose and directly into `bun run lint` and a per-edit hook:

- **`bun run lint` (~2.2s)** now chains **8 gates**: `oxlint`, `check:colors`, `check:motion`, `check:labels`, `check:scale`, `check:classes`, `check:conventions`, and `check:comments`.
- **Compiler-backed `check:classes`** (`packages/brand-check/src/rules/classes.ts`): compiles every extracted class against the kit's actual Tailwind v4 stylesheets. Fails on any hallucinated utility (`rounded-foo`, `shadow-soft`, `text-brand-blue`), typoed variant (`hovr:bg-muted`), or undeclared CSS variable (`text-[var(--foo)]`, `bg-(--nope)`). On its first run, it caught **4 real silent bugs** already in the repo (`ring-sidebar-outline` missing in Astro `kit.css`, Svelte `collection-toolbar` using Astro-only outline tokens, `origin-top-center` → `origin-top`, and dead `ps-out`).
- **Closed-set `scale` & raw CSS rules:** closed allowlists for `font-*`, `rounded-*`, and `shadow-*`; raw CSS `font-weight` must use `var(--font-weight-*)`; raw CSS `font-size` rejects `px`/`rem`/`vw`; `colors.js` rejects raw `rgb()`/`hsl()`/`oklch()` and named colors in `.css`, `<style>`, `style=""`, utilities, and TS string literals.
- **New `check:conventions` & `check:exports`:** enforces `astro:page-load` via `onPage`/`mountEach`, single core theme runtime (caught and removed a duplicate runtime in `svelte-app`), bun-only lockfile, and fails on unrecorded new or removed package export paths.
- **Instant per-edit agent feedback (`.claude/settings.json`):** a `PostToolUse` hook (`hmziq-brand hook`) runs all brand rules on every `Edit`/`Write`/`MultiEdit` in **70–100ms** and exits `2` with exact line-numbered findings so agents fix drift immediately instead of relying on memory.

---

## 6. Repo Cleanup: `.changeset/`, Dead Docs, `AGENTS.md`, and `README.md`

- **Deleted `.changeset/` (132 tracked `.md` files, 78.8 KB):** removed `@changesets/cli` and `check:changesets`, and added `.changeset/` to `.gitignore` so temporary release notes never pile up in git again.
- **Deleted dead prose:** removed `BRAND.md` (85 KB), `APP-BLOCKS.md` (98 KB), `scripts/brand-kit.ts`, and 21 redundant markdown docs under `docs/`, `packages/`, `boilerplates/`, and `apps/`.
- **Shrunk `AGENTS.md` from `9,165 B` → `348 B` (3 rules):** Bun only, run `bun run lint` / `bun run check`, read code/types/check output.
- **Dead-simple `README.md` (17 lines):** replaced the 13 KB root README with the `hmziq` lockup logo, a 6-line package map, and `bun install && bun run check`.

---

## 7. Empirical Proof: Two Blinded A/B/C Ablations

Rather than guessing what text to keep, we ran two pre-registered, blinded A/B/C ablation evals. Both used the same pre-registered prune rule: **drop the larger text set unless its median score beats the smaller set by at least 2.0 points** on a 20-point rubric (12 automated probes + 8 blinded Opus judge).

### Ablation 1: Unstructured Docs & `AGENTS.md`

- **Task:** add a new shared cross-kit piece end-to-end (core props, Svelte + Astro twins, story, roster, markup fixture, passing all gates).
- **Replicates:** 9 fresh isolated clones (3 per condition) differing _only_ in doc files.

| Condition                          | Doc bytes | Totals (3 reps) | **Median** | Judge median | Mean time | Docs never opened |
| ---------------------------------- | --------: | --------------- | ---------: | -----------: | --------: | ----------------- |
| **A** (full pre-prune docs)        |   753,696 | 18, 19, 18      |     **18** |        6 / 8 |      3.3m | 22 of 28          |
| **B** (domain-only pruned)         |   142,701 | 19, 20, 19      |     **19** |        7 / 8 |      3.8m | 13 of 17          |
| **C** (minimal 3-rule `AGENTS.md`) |   **348** | 17, 19, 19      |     **19** |        7 / 8 |  **2.7m** | —                 |

- **Verdict: Winner = C.** Extra prose in Condition A actually **hurt** (-1 pt median, and 2 of 3 A runs wasted turns writing obsolete `.changeset/` files because stale docs told them to). Every single run scored `12/12` on automated probes because the lints — not the docs — enforced the rules.
- **Recurring failure turned into lint (not prose):** 4 of 9 runs forgot to update `packages/brand-astro/exports.snapshot.txt`. We made `check:exports` fail on unrecorded new paths and chained it into `bun run check`.

### Ablation 2: Code Comments (Interactive `hc` Claude Sub-Agents)

- **Task:** add WhatsApp and Threads as share networks for `ShareBar` end-to-end (`@hmziqrs/brand-core/social`, Svelte + Astro `ShareBar`, tests, and `markup-fixtures.json`).
- **Setup:** 9 isolated clones verified **AST-token-identical** (0 code mismatches), differing _only_ in comments, executed by **9 interactive `hc` Claude Sonnet sub-agents** and graded by automated probes + a **28-assertion hidden acceptance test** + a blinded interactive **Opus `hc` judge** on comment-normalized diffs.

| Condition                           | Comment bytes | Totals (3 reps) | **Median** | Judge median | Hidden test |
| ----------------------------------- | ------------: | --------------- | ---------: | -----------: | ----------- |
| **A** (current comments)            |       207,345 | 20, 20, 19      |     **20** |        8 / 8 | 28/28 (×3)  |
| **B** (contract-only comments)      |       124,051 | 20, 20, 20      |     **20** |        8 / 8 | 28/28 (×3)  |
| **C** (zero non-directive comments) |    **18,358** | 20, 20, 20      |     **20** |        8 / 8 | 28/28 (×3)  |

_(Condition C's 18 KB was the historical ablation snapshot: at the time it consisted only of functional directives — `brand-check-ignore-next-line`, `svelte-ignore`, `neutral-ignore-start/end`, `@ts-*`, shebangs, generated headers, and JS JSDoc types required by `tsc` `checkJs`. Current policy is stricter: the `suppressions` rule now bans inline suppressions, and `// why:` is the only allowed invariant comment form.)_

- **Verdict: Winner = C.** Every single zero-comment run scored a perfect **20/20** (`12/12` automated, `28/28` hidden assertions, `8/8` blinded Opus judge) — proving that when types, names, and automated lints are strong, **189 KB of prose comments add zero lift** and only burn tokens.

---

## 8. Before vs. After

| Metric                                            | Before                     | After                                                                   |
| ------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| Off-scale token findings (`check:scale`)          | 2,564 (459 files)          | **0**                                                                   |
| Visual consistency audit (Chromium, light + dark) | 7 / 10                     | **10 / 10**                                                             |
| `bun run lint` scope                              | `oxlint` only              | `oxlint --deny-warnings` + **8 brand/Tailwind v4 gates** (~2.2s)        |
| Per-edit agent feedback                           | Rely on `AGENTS.md` memory | `PostToolUse` hook (`oxlint --deny-warnings` + all brand rules, exit 2) |
| Tracked `.changeset/*.md` files                   | 132 (78.8 KB)              | **0** (gitignored)                                                      |
| Agent-facing repo docs                            | 832,471 B                  | **348 B** (`AGENTS.md`, 3 rules)                                        |
| Root `README.md`                                  | 13 KB                      | **17 lines** (logo + quick start)                                       |
| Empirical doc ablation winner                     | 753 KB (`18/20`)           | **348 B (`19/20`, fastest)**                                            |
| Empirical comment ablation winner                 | 207 KB (`20/20`)           | **0 non-directive (`20/20`, 28/28 hidden)**                             |

---

## 9. Agents Can't Argue with a Gate

Every rule an agent must follow here is a check with a failure message, and no comment can switch one off.

| Metric              |                                     Before |                                                                                                    After |
| ------------------- | -----------------------------------------: | -------------------------------------------------------------------------------------------------------: |
| Comment units       | 2,129 (207 KB, plus 18 KB `checkJs` JSDoc) | **0 non-directive** (2,267 comments stripped across 416 files; native `.ts` removed the JSDoc exception) |
| Inline suppressions |                                         94 |                                  **0** (inline-ignore code deleted from `brand-check` & `check-neutral`) |
| `oxlint` warnings   |                     352 (across 127 rules) |                                                                   **0**, enforced with `--deny-warnings` |
| `AGENTS.md`         |                                    9,165 B |                               **525 B (4 rules; the fourth points agents at the kit's component index)** |

The loop is three lines: edit → the `PostToolUse` hook (`hmziq-brand hook`) → exit 2 with `file:line rule message` → the agent fixes it. The same rules run in `bun run lint`, so CI and the agent see one truth.

Before, `data-state.svelte` carried both a `svelte-ignore state_referenced_locally` and a prose comment explaining why reading `delay` once was intentional. After, `untrack(() => delay)` expresses that intent in code, so neither the comment nor the suppression is needed:

```svelte
// before
// Read once at setup: changing `delay` later has no effect.
// svelte-ignore state_referenced_locally
const showSkeleton = delayed(() => status === "pending", delay);

// after
const showSkeleton = delayed(() => status === "pending", untrack(() => delay));
```

Svelte-check reports **0 errors and 0 warnings** with `--fail-on-warnings`, Astro check reports **0 errors and 0 warnings**, and the native `.ts` conversion removed the JSDoc exception, so `tsc` checks the same source the runtime runs.

The ablation still holds: zero non-directive comments scored **20/20** against 207 KB of comments. The gate, not the prose, did the work.
