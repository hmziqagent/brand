import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkHtml,
  checkSource,
  loadConfig,
  resolveScopes,
  scopeExemption,
  type Finding,
  type HtmlRule,
  type ResolvedScope,
  type SourceRule,
} from "../packages/brand-check/index.ts";

type Example =
  | { kind: "source"; file: string; rules: readonly SourceRule[] }
  | { kind: "html"; file: string; rules: readonly HtmlRule[] };
type Check = { why: string; paths: readonly string[]; scan: () => Promise<string[]>; examples: readonly Example[] };

const root = fileURLToPath(new URL("..", import.meta.url));
const at = (path: string): string => join(root, path);
const line = (finding: Finding): string =>
  `${relative(root, finding.file)}:${finding.line ?? 0}  ${finding.snippet}  (${finding.message})`;

const loaded = await loadConfig(at("brand.config.ts"));
const scopes = resolveScopes(loaded);
const scope = (name: string): ResolvedScope => {
  const found = scopes.find((candidate) => candidate.name === name);
  if (found === undefined) throw new Error(`brand.config.ts has no "${name}" scope`);
  return found;
};
const classScopes = scopes.filter((candidate) => candidate.name.startsWith("classes-"));

const scanPaths = async (
  target: ResolvedScope,
  paths: readonly string[],
  rules: readonly SourceRule[],
): Promise<string[]> => {
  const out: string[] = [];
  for (const rule of rules) {
    const found = await checkSource(paths, {
      rules: [rule],
      exempt: scopeExemption(target),
      cwd: target.dir,
      stylesheet: target.stylesheet.length > 0 ? target.stylesheet : undefined,
      defines: target.defines.length > 0 ? target.defines : undefined,
      since: target.since,
    });
    out.push(...found.map(line));
  }
  return out;
};

const scan = (target: ResolvedScope, rules: readonly SourceRule[] = target.sourceRules): Promise<string[]> =>
  scanPaths(target, target.paths, rules);

const repoPath = (path: string): string => (isAbsolute(path) ? relative(root, path) : path);
const tracked = (paths: readonly string[]): string[] => {
  const result = Bun.spawnSync(["git", "ls-files", "-co", "--exclude-standard", "--", ...paths.map(repoPath)], {
    cwd: root,
  });
  if (result.exitCode !== 0)
    throw new Error(`git ls-files failed (exit ${result.exitCode}): ${result.stderr.toString().trim()}`);
  return result.stdout
    .toString()
    .split("\n")
    .filter((path) => path !== "" && existsSync(at(path)));
};

const examples = (stem: string, rules: readonly SourceRule[]): Example[] =>
  ["failing", "passing"].flatMap((state) =>
    ["astro", "svelte"].map((ext): Example => ({ kind: "source", file: `${stem}-${state}.${ext}`, rules })),
  );
const pages = (stem: string, rules: readonly HtmlRule[]): Example[] =>
  ["failing", "passing"].map((state): Example => ({ kind: "html", file: `${stem}-${state}.html`, rules }));

const conventions = [
  {
    name: "page lifecycle",
    pattern: /addEventListener\(\s*["'`]astro:page-load/,
    applies: (file: string) => file !== "packages/brand-core/src/page.ts",
    fix: "wire elements with onPage / mountEach from @hmziqrs/brand-core/page",
  },
  {
    name: "color module",
    pattern: /^\s*import\s/,
    applies: (file: string) => file === "packages/brand-core/src/color.ts",
    fix: "color.ts is a leaf module: keep it free of imports",
  },
  {
    name: "theme runtime",
    pattern:
      /localStorage\.(?:get|set|remove)Item\(\s*["'`]theme["'`]|classList\.(?:add|remove|toggle)\(\s*["'`]dark["'`]/,
    applies: (file: string) => file !== "packages/brand-core/src/theme.ts",
    fix: "use ThemeInit / ThemeToggle, or getTheme / setTheme from @hmziqrs/brand-core/theme",
  },
];
const source = /^(packages|boilerplates|apps)\/[^/]+\/src\/.+\.(ts|js|mjs|svelte|astro|html)$/;
const namingSource = /^(packages|boilerplates|apps)\/[^/]+\/src\/.+\.(ts|js|mjs|svelte|astro|html|json|css)$/;
const stockDirs = ["packages/brand-astro/src/starwind/", "packages/brand-svelte/src/lib/ui/"];
const isStock = (file: string): boolean =>
  stockDirs.some((dir) => file.startsWith(dir)) && !file.startsWith("packages/brand-svelte/src/lib/ui/combobox/");
const lockfiles = new Set(["package-lock.json", "npm-shrinkwrap.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb"]);

const colors = scope("colors");
const motion = scope("motion");
const labels = scope("labels");
const scale = scope("scale");
const comments = scope("comments");
const i18nKit = scope("i18n-kit");
const i18nCore = scope("i18n-core");
const i18nStarters = scope("i18n-starters");
const i18nRules: readonly SourceRule[] = ["literal-text", "rtl", "intl", "messages", "locale-links"];
const starterRules: readonly SourceRule[] = ["rtl", "intl", "messages", "locale-links"];

const checks = {
  colors: {
    why: "colors that don't come from the theme",
    paths: colors.paths,
    scan: () => scan(colors, ["colors"]),
    examples: examples("colors", ["colors"]),
  },
  motion: {
    why: "movement on hover, press or focus; feedback is color-only",
    paths: motion.paths,
    scan: () => scan(motion, ["motion"]),
    examples: examples("motion", ["motion"]),
  },
  labels: {
    why: "mono or spaced-out uppercase labels; use type.label or type.small",
    paths: labels.paths,
    scan: () => scan(labels, ["labels"]),
    examples: [...examples("labels", ["labels"]), ...pages("labels", ["labels"]), ...pages("above-h1", ["above-h1"])],
  },
  scale: {
    why: "off the token set (spacing, type, radius, shadow)",
    paths: scale.paths,
    scan: () => scan(scale, ["scale", "scale-names", "radius-nesting"]),
    examples: ["scale-failing.css", "scale-passing.css"].map((file): Example => ({
      kind: "source",
      file,
      rules: ["scale"],
    })),
  },
  classes: {
    why: "classes Tailwind generates nothing for",
    paths: classScopes.flatMap((target) => [...target.paths, ...target.stylesheet, ...target.defines]),
    scan: async () => [...new Set((await Promise.all(classScopes.map((target) => scan(target, ["classes"])))).flat())],
    examples: [],
  },
  comments: {
    why: "comments or suppressions",
    paths: comments.paths,
    scan: () => scanPaths(comments, tracked(comments.paths).map(at), ["comments", "suppressions"]),
    examples: ["comments-failing.ts", "comments-passing.ts"].map((file): Example => ({
      kind: "source",
      file,
      rules: ["comments", "suppressions"],
    })),
  },
  i18n: {
    why: "text, direction, formatting or links that ignore the locale",
    paths: [...i18nKit.paths, ...i18nCore.paths, ...i18nStarters.paths],
    scan: async () => [
      ...(await scan(i18nKit, i18nRules)),
      ...(await scan(i18nCore, ["intl", "locale-links"])),
      ...(await scan(i18nStarters, starterRules)),
    ],
    examples: examples("i18n", i18nRules),
  },
  naming: {
    why: "kicker or eyebrow labels above a heading",
    paths: [],
    scan: () =>
      Promise.resolve(
        tracked(["."]).flatMap((file) => {
          if (!namingSource.test(file) || isStock(file)) return [];
          return readFileSync(at(file), "utf8")
            .split("\n")
            .flatMap((text, i) =>
              /\b(?:kicker|eyebrow)\b/i.test(text)
                ? [`${file}:${i + 1}  ${text.trim()}  (remove it: the heading carries itself)`]
                : [],
            );
        }),
      ),
    examples: [],
  },
  conventions: {
    why: "convention breaks",
    paths: [],
    scan: () =>
      Promise.resolve(
        tracked(["."]).flatMap((file) => {
          if (lockfiles.has(file.split("/").at(-1) ?? ""))
            return [`${file}  bun only: bun.lock is the only lockfile; delete it`];
          if (!source.test(file)) return [];
          const lines = readFileSync(at(file), "utf8").split("\n");
          return conventions
            .filter((rule) => rule.applies(file))
            .flatMap((rule) =>
              lines.flatMap((text, i) =>
                rule.pattern.test(text) ? [`${file}:${i + 1}  ${rule.name}: ${rule.fix}`] : [],
              ),
            );
        }),
      ),
    examples: [],
  },
} satisfies Record<string, Check>;

type Name = keyof typeof checks;
const isName = (name: string): name is Name => Object.hasOwn(checks, name);

async function selfTest(example: Example): Promise<string[]> {
  const path = at(`scripts/examples/${example.file}`);
  const found =
    example.kind === "html"
      ? await checkHtml(path, { rules: example.rules })
      : await checkSource([path], { rules: example.rules });
  if (example.file.includes("-passing")) return found.map((f) => `${example.file} should pass: ${line(f)}`);
  return example.rules
    .filter((rule) => !found.some((f) => f.rule === rule))
    .map((rule) => `${example.file} no longer trips ${rule}`);
}

async function run(name: Name): Promise<boolean> {
  const check: Check = checks[name];
  const missing = check.paths
    .filter((path) => !existsSync(path))
    .map((path) => `${relative(root, path)} is missing; the check no longer covers it`);
  const tested = await Promise.all(check.examples.map(selfTest));
  const problems = [...missing, ...tested.flat(), ...(await check.scan())];
  if (!problems.length) return true;
  console.error(`${name}: ${problems.length} ${check.why}`);
  for (const problem of problems) console.error(`  ${problem}`);
  return false;
}

const asked = process.argv.slice(2);
const unknown = asked.filter((name) => !isName(name));
if (unknown.length) throw new Error(`Unknown check: ${unknown.join(", ")}. Known: ${Object.keys(checks).join(", ")}`);
const names = asked.filter(isName);
const selected = names.length ? names : Object.keys(checks).filter(isName);
const results = await Promise.all(selected.map(run));
if (results.includes(false)) process.exit(1);
console.log(`brand lint ok: ${selected.join(", ")}`);
