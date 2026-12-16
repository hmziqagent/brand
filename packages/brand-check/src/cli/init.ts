import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import type { Dirent } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Command } from "./command.ts";

export const initUsage = `Usage: hmziq-brand init [options]

Scaffolds brand.config.ts, oxlint.config.ts and .oxfmtrc.json.
With project.inlang/settings.json, adds an i18n scope: messages, locale-links, intl and rtl, and literal-text as a warning.
On Node without type stripping it writes brand.config.mjs and oxlint.config.mjs.
  --non-ui   skip the UI scope; keep only comments and suppressions
  --hook     add a .claude/settings.json PostToolUse hook calling hmziq-brand hook
  --force    overwrite files that already exist
  -h, --help show this

Never rewrites an existing tsconfig.json; it prints the extends line to add.`;

type Options = { nonUi: boolean; hook: boolean; force: boolean; help: boolean };

const stylesheets = [
  "src/styles/global.css",
  "src/styles/app.css",
  "src/app.css",
  "src/styles.css",
  "src/index.css",
  "app/globals.css",
];
const brandNames = ["brand.config.ts", "brand.config.js", "brand.config.mjs", "brand.config.json"];
const tailwind = /@import\s+["']tailwindcss["']|@tailwind\s/;

function parseInit(argv: string[]): Options {
  const { values } = parseArgs({
    args: argv,
    allowPositionals: false,
    options: {
      "non-ui": { type: "boolean", default: false },
      hook: { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  return { nonUi: values["non-ui"], hook: values.hook, force: values.force, help: values.help };
}

function hasTailwind(file: string): boolean {
  try {
    return tailwind.test(readFileSync(file, "utf8"));
  } catch {
    return false;
  }
}

function scanStylesheets(dir: string, depth: number): string | null {
  if (depth > 4) return null;
  let entries: Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = scanStylesheets(path, depth + 1);
      if (found !== null) return found;
    } else if (entry.name.endsWith(".css") && hasTailwind(path)) {
      return path;
    }
  }
  return null;
}

function findStylesheet(cwd: string): string | null {
  for (const path of stylesheets) {
    const file = join(cwd, path);
    if (existsSync(file) && hasTailwind(file)) return path;
  }
  const scanned = scanStylesheets(join(cwd, "src"), 0);
  return scanned === null ? null : relative(cwd, scanned).split("\\").join("/");
}

function repoScope(): string {
  return `    {
      name: "repo",
      paths: ["."],
      rules: ["suppressions"],
      enable: ["comments"],
    },`;
}

function uiScope(stylesheet: string | null): string {
  const rules = [
    "colors",
    "motion",
    "labels",
    "scale",
    "scale-names",
    "radius-nesting",
    ...(stylesheet === null ? [] : ["classes"]),
    "above-h1",
  ];
  const sheet = stylesheet === null ? "" : `\n      stylesheet: ${JSON.stringify(stylesheet)},`;
  return `    {
      name: "ui",
      paths: ["src"],
      html: "dist",${sheet}
      rules: [${rules.map((rule) => `"${rule}"`).join(", ")}],
    },`;
}

function i18nScope(): string {
  const rules = ["messages", "locale-links", "intl", "rtl", "literal-text"];
  return `    {
      name: "i18n",
      paths: ["src"],
      rules: [],
      enable: [${rules.map((rule) => `"${rule}"`).join(", ")}],
      warn: ["rtl", "literal-text"],
      exempt: { "*": ["**/paraglide/**"] },
    },`;
}

function brandConfig(nonUi: boolean, stylesheet: string | null, typescript: unknown, i18n: boolean): string {
  const parts = nonUi ? [repoScope()] : [uiScope(stylesheet), repoScope()];
  if (i18n) parts.push(i18nScope());
  const body = `  scopes: [\n${parts.join("\n")}\n  ],`;
  if (!typescript) return `export default {\n${body}\n};\n`;
  return `import { defineConfig } from "@hmziqrs/brand-check";

export default defineConfig({
${body}
});
`;
}

const oxlintConfig = `import { defineConfig } from "oxlint";
import base from "@hmziqrs/brand-check/oxlint";
import typeAware from "@hmziqrs/brand-check/oxlint/type-aware";

export default defineConfig({
  extends: [base, typeAware],
});
`;

const hookSettings = `{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "cd \\"$CLAUDE_PROJECT_DIR\\" && ./node_modules/.bin/hmziq-brand hook",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
`;

function write(cwd: string, path: string, content: string, force: boolean): boolean {
  const file = join(cwd, path);
  if (existsSync(file) && !force) {
    console.log(`skipped ${path} (exists; use --force to overwrite)`);
    return false;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  console.log(`created ${path}`);
  return true;
}

function writeBrand(cwd: string, name: string, content: string, force: boolean): void {
  const existing = brandNames.find((candidate) => existsSync(join(cwd, candidate)));
  if (existing !== undefined && !force) {
    console.log(`skipped ${existing} (exists; use --force to overwrite)`);
    return;
  }
  if (existing !== undefined) rmSync(join(cwd, existing), { force: true });
  write(cwd, name, content, true);
}

export function runInit(argv: string[], cwd: string, typescript: unknown = process.features.typescript): number {
  let options: Options;
  try {
    options = parseInit(argv);
  } catch (error) {
    console.error(`${error instanceof Error ? error.message : String(error)}\n\n${initUsage}`);
    return 2;
  }
  if (options.help) {
    console.log(initUsage);
    return 0;
  }
  const brandName = typescript ? "brand.config.ts" : "brand.config.mjs";
  const i18n = existsSync(join(cwd, "project.inlang", "settings.json"));
  writeBrand(cwd, brandName, brandConfig(options.nonUi, findStylesheet(cwd), typescript, i18n), options.force);
  const legacy = [".oxlintrc.json", ".oxlintrc.jsonc"].find((name) => existsSync(join(cwd, name)));
  const oxlintName = typescript ? "oxlint.config.ts" : "oxlint.config.mjs";
  if (legacy !== undefined) {
    console.log(`skipped ${oxlintName} (${legacy} exists; add "@hmziqrs/brand-check/oxlint" to its extends)`);
  } else {
    write(cwd, oxlintName, oxlintConfig, options.force);
  }
  write(
    cwd,
    ".oxfmtrc.json",
    readFileSync(fileURLToPath(new URL("../../oxfmt.json", import.meta.url)), "utf8"),
    options.force,
  );
  if (options.hook) write(cwd, ".claude/settings.json", hookSettings, options.force);
  console.log(
    'tsconfig: add "@hmziqrs/brand-check/tsconfig.strict.json" to "extends" without dropping the existing one',
  );
  return 0;
}

export const init: Command = {
  name: "init",
  summary: "scaffold brand, oxlint and oxfmt configs",
  usage: initUsage,
  run: (argv, cwd) => Promise.resolve(runInit(argv, cwd)),
};
