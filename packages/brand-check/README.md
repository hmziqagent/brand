# @hmziqrs/brand-check

The hmziq brand rules as a check: theme colors only, no movement on hover, no
mono or tracked uppercase labels, spacing and type on the scale, nothing above a
page's h1. It runs on source files and on built HTML. The same package ships the
shared oxlint, oxfmt and TypeScript presets, so every repo, UI or not, needs
only this one dev dependency for its quality gates.

```sh
bun add -D @hmziqrs/brand-check oxlint oxfmt
bun add -D oxlint-tsgolint   # optional: type-aware lint rules
bunx hmziq-brand init
```

The `hmziq-brand` command runs on Node 22.18 or later and on Bun. That is
the first Node that strips types by default, which `brand.config.ts` and
`oxlint.config.ts` need. With type stripping turned off, `init` writes
`.mjs` files instead.

## Commands

| Command                    | What it does                                          |
| -------------------------- | ----------------------------------------------------- |
| `check [paths...]`         | Runs the brand rules on source files and built pages  |
| `lint [paths...]`          | Runs oxlint with the shared preset                    |
| `fmt [--check] [paths...]` | Runs oxfmt with the shared config                     |
| `hook`                     | Checks the file an editing agent just wrote           |
| `contrast`                 | Measures a palette's contrast pairs in light and dark |
| `init`                     | Writes the config files for a new repo                |

`hmziq-brand <command> --help` lists a command's options. Exit 1 means a
finding is an error; exit 2 is a usage or config error.

### check

With no paths, every scope in the nearest `brand.config.ts` runs. With paths,
only the scopes that cover them run, limited to those paths. Without a config,
the source rules run on `./src` and the HTML rules on `./dist` when it holds
built pages.

| Option                |                                                                               |
| --------------------- | ----------------------------------------------------------------------------- |
| `--rules a,b`         | Run only these rules. `comments` runs only when named                         |
| `--since <rev>`       | `comments` and `suppressions` report only what is new since this git revision |
| `--html <dir>`        | Run the HTML rules on this folder of built pages                              |
| `--no-html`           | Skip the HTML rules                                                           |
| `--stylesheet <css>`  | The Tailwind entry stylesheet for `classes`, over the scopes' own             |
| `--format text\|json` | Output format, `text` by default                                              |
| `--warn <rule>`       | Report this rule as a warning, not an error (repeatable, or `a,b`)            |

Run it after the site's build, so the HTML rules see fresh pages. When a
scope sets `html` and that folder is missing or holds no `.html` files,
`check` prints a warning naming the HTML rules that did not run, instead of
passing quietly. `--no-html` skips the HTML rules and the warning.

### lint

Runs oxlint with `@hmziqrs/brand-check/oxlint`. When `oxlint-tsgolint` is
installed it also adds `@hmziqrs/brand-check/oxlint/type-aware` and
`--type-aware`. It always passes `--deny-warnings` and
`--report-unused-disable-directives-severity=error`.

A local `oxlint.config.*` that already extends those presets (directly or
through another config) is passed to oxlint with `-c` as it is. Any other
local `oxlint.config.*` or `.oxlintrc.json` is layered on top of the presets
it leaves out, so a preset is never extended twice. `-c` on the command line
skips all of this. Other options and paths go to oxlint unchanged.

### fmt

Runs oxfmt with the shared config. A local `.oxfmtrc.json` or
`.oxfmtrc.jsonc` is merged on top of it: its keys win, and its
`ignorePatterns` are added to the shared ones, so a file that only sets
`ignorePatterns` keeps the shared style. The shared config ignores
`**/dist/**`, `**/.astro/**`, `**/.expo/**`, `**/.turbo/**` and
`**/.wrangler/**`. A local `oxfmt.config.*`, or `-c`, replaces the shared
config. `--check` lists the files that would change.

### hook

Checks the files an edit tool just wrote against every scope that owns them,
and runs oxlint on them with the same presets and flags as `lint`, including
`--type-aware` when `oxlint-tsgolint` is installed. It reads Claude Code `PostToolUse` JSON from stdin,
or takes `--file <path>` (repeatable) from any other agent. Rules report only
what is new since `HEAD` unless `--since` or the config's `since` says
otherwise, so editing an old file is not blocked by what was already there. It
exits 2 with the findings on stderr, and 0 when the file is clean or outside
every scope. `init --hook` writes the Claude Code settings:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && ./node_modules/.bin/hmziq-brand hook",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

### contrast

Joins a palette with `@hmziqrs/brand-core/system.css` and measures every
contrast pair in light and dark. It fails when a pair is below AA, when the
palette leaves out a token listed in `paletteTokens`
(`@hmziqrs/brand-core/palette`), or when light and dark disagree on a
non-color token. The palette is `--theme <palette.css>` (repeatable), else
`theme` in `brand.config.ts`, else hmziq's own. Kit status pairs are added
when `@hmziqrs/brand-astro` is installed. Needs `@hmziqrs/brand-core` next to
the checker.

```sh
hmziq-brand contrast --theme src/styles/palette.css
```

### init

Writes `brand.config.ts`, `oxlint.config.ts` and `.oxfmtrc.json`. It finds
the Tailwind stylesheet for the `ui` scope, and never touches an existing
`tsconfig.json`: it prints the `extends` line to add.

| Option     |                                                            |
| ---------- | ---------------------------------------------------------- |
| `--non-ui` | Skip the UI scope; keep only `comments` and `suppressions` |
| `--hook`   | Also write `.claude/settings.json` with the `hook` command |
| `--force`  | Overwrite files that exist                                 |

## Rules

| Rule             | Runs on      | Reports                                                             |
| ---------------- | ------------ | ------------------------------------------------------------------- |
| `colors`         | source       | A color typed in by hand instead of a theme token                   |
| `motion`         | source       | Movement on hover, press or focus; feedback is color only           |
| `labels`         | source, HTML | Mono or spaced-out uppercase labels                                 |
| `scale`          | source       | Spacing, type, weight, radius or shadow off the scale               |
| `scale-names`    | source       | Stock radius or shadow names instead of the roles                   |
| `radius-nesting` | source       | Nested radii that do not subtract their container's inset           |
| `classes`        | source       | Classes Tailwind generates nothing for; needs the site's stylesheet |
| `comments`       | source       | Code comments. Opt-in                                               |
| `suppressions`   | source       | `eslint-disable`, `brand-check-ignore` and other ignore markers     |
| `above-h1`       | HTML         | Text above a page's h1                                              |

`comments` allows `// why: …` lines, `/* why: … */` blocks in CSS, HTML,
Astro and Svelte, `/// <reference>` lines, `/** @deprecated */` on an export,
JSDoc `@type` in `.js` files and a bin's shebang. `suppressions` allows
`@ts-expect-error` with a description, like the oxlint preset.

## brand.config.ts

One config for the whole repo. The checker walks up from the file or folder it
checks to the nearest `brand.config.ts`, `.js`, `.mjs` or `.json`, then
to a `package.json` with a `"brand"` key, and stops at the git root. Paths
are relative to the config's folder, and unknown keys are errors.

```ts
import { defineConfig } from "@hmziqrs/brand-check";

export default defineConfig({
  theme: "apps/web/src/styles/palette.css",
  scopes: [
    {
      name: "web",
      paths: ["apps/web/src"],
      html: "apps/web/dist",
      stylesheet: "apps/web/src/styles/global.css",
      profile: "core",
      exempt: { colors: ["apps/web/src/components/og/**"] },
    },
    {
      name: "repo",
      paths: ["apps/api/src", "packages", "scripts"],
      rules: ["suppressions"],
      enable: ["comments"],
    },
  ],
});
```

| Key                   |                                                                                |
| --------------------- | ------------------------------------------------------------------------------ |
| `since`               | A git revision: `comments` and `suppressions` report only what is new since it |
| `scopes[].since`      | The same, for one scope; falls back to the top-level `since`                   |
| `theme`               | A palette file, or several. Exempt from `colors`, and what `contrast` measures |
| `scopes[].name`       | Shown in the output                                                            |
| `scopes[].paths`      | Required. The source folders and files the scope covers                        |
| `scopes[].html`       | The built pages for the HTML rules; `check` warns when the folder is missing   |
| `scopes[].stylesheet` | The Tailwind entry stylesheet, for `classes`                                   |
| `scopes[].defines`    | More files to read class and variable definitions from, for `classes`          |
| `scopes[].profile`    | `"hmziq"` (the default) or `"core"`                                            |
| `scopes[].enable`     | Opt-in rules to add to the profile: `comments`                                 |
| `scopes[].rules`      | The exact rules, in place of the profile                                       |
| `scopes[].exempt`     | Globs per rule, or `"*"` for every rule; `!` re-includes                       |
| `scopes[].warn`       | Rules reported as warnings, not errors                                         |

`package.json` takes the same object under `"brand"`.

## Profiles

A scope without `rules` gets its profile's rules.

- `hmziq`, the default: every rule but `comments`. That is `colors`,
  `motion`, `labels`, `scale`, `scale-names`, `radius-nesting`, `classes`,
  `suppressions` and `above-h1`.
- `core`: `colors`, `motion`, `above-h1`, `classes` and
  `suppressions`, the rules any site on the kit keeps. Sites with their own
  spacing and type scale, or their own UI primitives, use it.

`comments` is in neither profile: turn it on with `enable: ["comments"]`.
`enable` takes only opt-in rules; `rules` replaces the profile entirely.
When a profile brings `classes` but the scope has no `stylesheet`,
`classes` is skipped with a notice; when `rules` names it, the missing
stylesheet is an error.

## Presets

| Export                   | What                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.`                      | `defineConfig`, `checkSource`, `checkHtml`, `loadConfig`, `findConfig`, `resolveScopes`, `profiles`, the rule lists and their types                                            |
| `./oxlint`               | The base oxlint rules, plain ESM with `**/` globs so they work at any depth                                                                                                    |
| `./oxlint/type-aware`    | Rules that need type information; install `oxlint-tsgolint`                                                                                                                    |
| `./oxlint/server`        | Turns `no-console` off in `**/src/**`, for APIs, workers and tools; `serverOverride(globs)` does it for chosen folders                                                         |
| `./oxfmt.json`           | The shared oxfmt config                                                                                                                                                        |
| `./tsconfig.strict.json` | Strictness flags only: `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax` |

oxlint's `.oxlintrc.json` `extends` takes only relative paths, so extend the
preset from `oxlint.config.ts`, or run `hmziq-brand lint`, which does it for
you:

```ts
import { defineConfig } from "oxlint";
import base from "@hmziqrs/brand-check/oxlint";
import typeAware from "@hmziqrs/brand-check/oxlint/type-aware";

export default defineConfig({ extends: [base, typeAware] });
```

Backends, workers and CLIs log to the console. A whole repo of them extends
`./oxlint/server` after the base; a monorepo adds `serverOverride` for the
folders that need it and keeps `no-console` in the UI:

```ts
import { defineConfig } from "oxlint";
import base from "@hmziqrs/brand-check/oxlint";
import { serverOverride } from "@hmziqrs/brand-check/oxlint/server";

export default defineConfig({
  extends: [base],
  overrides: [serverOverride(["apps/api/src/**", "workers/*/src/**"])],
});
```

The tsconfig overlay sets no `module`, `target`, `lib` or `jsx`, so it
goes after the framework's own base:

```json
{ "extends": ["astro/tsconfigs/strict", "@hmziqrs/brand-check/tsconfig.strict.json"] }
```

Versioned with `@hmziqrs/brand-core`, `@hmziqrs/brand-astro` and
`@hmziqrs/brand-svelte` as one fixed group.

Free for personal projects with a visible credit. Commercial use, or no credit, needs a paid license. See [LICENSE](./LICENSE).
