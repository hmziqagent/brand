import { readFile } from "node:fs/promises";
import { changedSince, collect, commentExtensions, exemption, isBin, sourceAt, sourceExtensions } from "./src/files.ts";
import { aboveH1Source } from "./src/rules/above-h1.ts";
import { classes, harvest, loadTailwind, type Tailwind } from "./src/rules/classes.ts";
import { colors } from "./src/rules/colors.ts";
import { comments } from "./src/rules/comments.ts";
import { controls } from "./src/rules/controls.ts";
import { intl, literalText, localeLinks, messages, rtl } from "./src/rules/i18n.ts";
import { kitMap, kitShadow, sourcesFindings } from "./src/rules/kit.ts";
import { checkPage } from "./src/rules/html.ts";
import { labels } from "./src/rules/labels.ts";
import { motion } from "./src/rules/motion.ts";
import { radiusNesting } from "./src/rules/radius.ts";
import { scanScale } from "./src/rules/scale.ts";
import { htmlRules, optInRules, sourceRules } from "./src/rules.ts";
import { suppressions } from "./src/rules/suppressions.ts";
import type { Finding, HtmlOptions, HtmlRule, Rule, SourceOptions } from "./src/types.ts";

export type { Exemption, Finding, HtmlOptions, HtmlRule, Rule, SourceOptions, SourceRule } from "./src/types.ts";
export { MissingRootError } from "./src/files.ts";
export { checkI18n, i18nFailed, placeholdersIn } from "./src/i18n.ts";
export type { I18nFinding, I18nLevel, I18nOptions } from "./src/i18n.ts";
export { allRules, htmlRules, optInRules, sourceRules } from "./src/rules.ts";
export {
  ConfigError,
  defineConfig,
  findConfig,
  findConfigPath,
  loadConfig,
  missingStylesheet,
  profiles,
  resolveScopes,
  scopeExemption,
} from "./src/config.ts";
export type { BrandConfig, LegacyConfig, LoadedConfig, Profile, ResolvedScope, ScopeConfig } from "./src/config.ts";

const scanners = {
  colors,
  motion,
  controls,
  labels,
  "above-h1": aboveH1Source,
  "literal-text": literalText,
  rtl,
  intl,
  messages,
  "locale-links": localeLinks,
  "radius-nesting": radiusNesting,
};
const gates = { comments, suppressions };

type ScannerKey = keyof typeof scanners;
type GateKey = keyof typeof gates;
type ScaleKey = "scale" | "scale-names";

const isScanner = (rule: Rule): rule is ScannerKey => Object.hasOwn(scanners, rule);
const isGate = (rule: Rule): rule is GateKey => Object.hasOwn(gates, rule);
const isScaleRule = (rule: Rule): rule is ScaleKey => rule === "scale" || rule === "scale-names";
const isHtmlRule = (rule: Rule): rule is HtmlRule => htmlRules.some((candidate) => candidate === rule);

type RunCtx = { roots: readonly string[]; options: SourceOptions; cwd: string };
type ClassCtx = {
  tailwind: Tailwind;
  declared: { defined: Set<string>; vars: Set<string> };
  ban?: ReadonlySet<string>;
};

async function readFiles(files: readonly string[]): Promise<Map<string, string>> {
  const entries = await Promise.all(
    files.map(async (file): Promise<[string, string]> => [file, await readFile(file, "utf8")]),
  );
  return new Map(entries);
}

async function checkGates(ctx: RunCtx, rules: readonly GateKey[]): Promise<Finding[]> {
  if (rules.length === 0) return [];
  const exempt = exemption(ctx.options.exempt, ctx.cwd);
  const since = ctx.options.since;
  const changed = since !== undefined ? changedSince(since, ctx.cwd) : null;
  const accept = (file: string): boolean => commentExtensions.test(file);
  const files = (await collect(ctx.roots, accept, ctx.cwd)).filter(
    (file) => accept(file) && (changed === null || changed.has(file)),
  );
  const entries = await Promise.all(
    files.map(async (file): Promise<[string, string]> => [file, await readFile(file, "utf8")]),
  );
  const findings: Finding[] = [];
  for (const [file, source] of entries) {
    const context = {
      previous: since !== undefined ? sourceAt(since, file) : undefined,
      bin: source.startsWith("#!") && isBin(file),
    };
    for (const rule of rules) if (!exempt(file, rule)) findings.push(...gates[rule](file, source, context));
  }
  return findings;
}

export async function checkSource(roots: readonly string[], options: SourceOptions = {}): Promise<Finding[]> {
  const ctx: RunCtx = { roots, options, cwd: options.cwd ?? process.cwd() };
  const requested =
    options.rules ??
    sourceRules.filter(
      (rule) => !optInRules.includes(rule) && (rule !== "classes" || options.stylesheet !== undefined),
    );
  const gateRules = requested.filter(isGate);
  const brandRules = requested.filter((rule) => !isGate(rule));
  const [brandFindings, gateFindings] = await Promise.all([
    brandRules.length > 0 ? checkBrand(ctx, brandRules) : Promise.resolve<Finding[]>([]),
    checkGates(ctx, gateRules),
  ]);
  return [...brandFindings, ...gateFindings];
}

async function prepareClasses(
  files: readonly string[],
  contents: ReadonlyMap<string, string>,
  ctx: RunCtx,
): Promise<ClassCtx> {
  if (ctx.options.stylesheet === undefined)
    throw new Error("The classes rule needs options.stylesheet, the site's Tailwind entry stylesheet");
  const extraFiles =
    ctx.options.defines !== undefined && ctx.options.defines.length > 0
      ? await collect(ctx.options.defines, (file) => sourceExtensions.test(file), ctx.cwd)
      : [];
  const missing = extraFiles.filter((file) => !contents.has(file));
  const [tailwind, extraContents] = await Promise.all([
    loadTailwind(ctx.options.stylesheet, ctx.cwd),
    readFiles(missing),
  ]);
  const declared = { defined: new Set<string>(), vars: new Set<string>() };
  for (const file of [...files, ...extraFiles]) {
    const source = contents.get(file) ?? extraContents.get(file) ?? "";
    harvest(file, source, declared.defined, declared.vars);
  }
  return { tailwind, declared, ban: new Set(ctx.options.ban) };
}

type BrandScan = {
  rules: readonly ScannerKey[];
  scaleRules: readonly ScaleKey[];
  exempt: (file: string, rule: Rule) => boolean;
  classCtx: ClassCtx | null;
};

function scanBrandFile(file: string, source: string, scan: BrandScan): Finding[] {
  const findings: Finding[] = [];
  for (const rule of scan.rules) if (!scan.exempt(file, rule)) findings.push(...scanners[rule](file, source));
  const activeScale = scan.scaleRules.filter((rule) => !scan.exempt(file, rule));
  if (activeScale.length > 0) {
    for (const finding of scanScale(file, source))
      if (activeScale.some((rule) => rule === finding.rule)) findings.push(finding);
  }
  if (scan.classCtx !== null && !scan.exempt(file, "classes"))
    findings.push(...classes(file, source, scan.classCtx.tailwind, scan.classCtx.declared, scan.classCtx.ban));
  return findings;
}

function sinceFiles(files: readonly string[], since: string | undefined, cwd: string): readonly string[] {
  if (since === undefined) return files;
  const changed = changedSince(since, cwd);
  return files.filter((file) => changed.has(file));
}

async function checkBrand(ctx: RunCtx, requested: readonly Rule[]): Promise<Finding[]> {
  const files = await collect(ctx.roots, (file) => sourceExtensions.test(file), ctx.cwd);
  const contents = await readFiles(files);
  const classCtx = requested.includes("classes") ? await prepareClasses(files, contents, ctx) : null;
  const kit = ctx.options.kit !== undefined && ctx.options.kit.length > 0 ? kitMap(ctx.options.kit, ctx.cwd) : null;
  const scan: BrandScan = {
    rules: requested.filter(isScanner),
    scaleRules: requested.filter(isScaleRule),
    exempt: exemption(ctx.options.exempt, ctx.cwd),
    classCtx,
  };
  const found = sinceFiles(files, ctx.options.since, ctx.cwd).flatMap((file) =>
    scanBrandFile(file, contents.get(file) ?? "", scan),
  );
  if (kit === null) return found;
  if (requested.includes("kit-shadow"))
    found.push(...files.filter((file) => !scan.exempt(file, "kit-shadow")).flatMap((file) => kitShadow(file, kit)));
  if (requested.includes("sources") && ctx.options.stylesheet !== undefined)
    found.push(
      ...sourcesFindings(files, contents, kit, [ctx.options.stylesheet].flat()).filter(
        (finding) => !scan.exempt(finding.file, "sources"),
      ),
    );
  return found;
}

export async function checkHtml(dir: string, options: HtmlOptions = {}): Promise<Finding[]> {
  const cwd = options.cwd ?? process.cwd();
  const rules = new Set((options.rules ?? htmlRules).filter(isHtmlRule));
  const exempt = exemption(options.exempt, cwd);
  const files = await collect([dir], (file) => file.endsWith(".html"), cwd);
  const contents = await readFiles(files);
  const findings: Finding[] = [];
  for (const file of files) {
    const allowed = [...rules].filter((rule) => !exempt(file, rule));
    if (allowed.length > 0) findings.push(...checkPage(file, contents.get(file) ?? "", new Set(allowed)));
  }
  return findings;
}

export { isLabel } from "./src/rules/labels.ts";
