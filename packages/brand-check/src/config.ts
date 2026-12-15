import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { exemption } from "./files.ts";
import { allRules, htmlRules, optInRules, sourceRules } from "./rules.ts";
import type { HtmlRule, Rule, SourceRule } from "./types.ts";

export type Profile = "hmziq" | "core";

export interface ScopeConfig {
  name?: string;
  paths: readonly string[];
  html?: string;
  stylesheet?: string | readonly string[];
  defines?: string | readonly string[];
  ban?: readonly string[];
  kit?: string | readonly string[];
  profile?: Profile;
  enable?: readonly Rule[];
  rules?: readonly Rule[];
  exempt?: Readonly<Record<string, readonly string[]>>;
  warn?: readonly Rule[];
  since?: string;
}

export interface BrandConfig {
  since?: string;
  theme?: string | readonly string[];
  scopes?: readonly ScopeConfig[];
}

export interface LegacyConfig {
  exempt: readonly string[];
  warn: readonly Rule[];
  stylesheet: readonly string[];
}

export interface LoadedConfig {
  path: string;
  dir: string;
  config: BrandConfig;
  legacy?: LegacyConfig;
}

export interface ResolvedScope {
  name: string;
  dir: string;
  config: string;
  paths: readonly string[];
  html?: string;
  stylesheet: readonly string[];
  defines: readonly string[];
  ban: readonly string[];
  kit: readonly string[];
  rules: readonly Rule[];
  classesExplicit: boolean;
  sourceRules: readonly SourceRule[];
  htmlRules: readonly HtmlRule[];
  exempt: Readonly<Record<string, readonly string[]>>;
  warn: readonly Rule[];
  since?: string;
}

export class ConfigError extends Error {
  readonly config: string;

  constructor(config: string, message: string) {
    super(`${config}: ${message}`);
    this.name = "ConfigError";
    this.config = config;
  }
}

export const profiles: Readonly<Record<Profile, readonly Rule[]>> = {
  core: ["colors", "motion", "above-h1", "classes", "suppressions"],
  hmziq: allRules.filter((rule) => !optInRules.some((candidate) => candidate === rule)),
};

const configNames = ["brand.config.ts", "brand.config.js", "brand.config.mjs", "brand.config.json"] as const;

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);
const isRule = (value: string): value is Rule => allRules.some((rule) => rule === value);

function expectString(value: unknown, at: string, file: string): string {
  if (typeof value !== "string" || value === "") throw new ConfigError(file, `${at} must be a non-empty string`);
  return value;
}

function optionalString(value: unknown, at: string, file: string): string | undefined {
  return value === undefined ? undefined : expectString(value, at, file);
}

function expectList(value: unknown, at: string, file: string): string[] {
  if (typeof value === "string") return [expectString(value, at, file)];
  if (!Array.isArray(value)) throw new ConfigError(file, `${at} must be a string or an array of strings`);
  return value.map((item, index) => expectString(item, `${at}[${index}]`, file));
}

function expectArray(value: unknown, at: string, file: string): string[] {
  if (!Array.isArray(value)) throw new ConfigError(file, `${at} must be an array of strings`);
  return value.map((item, index) => expectString(item, `${at}[${index}]`, file));
}

function optionalList(value: unknown, at: string, file: string): string[] | undefined {
  return value === undefined ? undefined : expectList(value, at, file);
}

function unknownKeys(value: Raw, allowed: readonly string[], at: string, file: string): void {
  for (const key of Object.keys(value)) {
    if (allowed.includes(key)) continue;
    const where = at === "" ? key : `${at}.${key}`;
    throw new ConfigError(file, `${where} is unknown; allowed keys: ${allowed.join(", ")}`);
  }
}

function rulesOf(list: readonly string[] | undefined, at: string, file: string): Rule[] | undefined {
  if (list === undefined) return undefined;
  return list.map((rule, index) => {
    if (!isRule(rule))
      throw new ConfigError(file, `${at}[${index}] must be one of ${allRules.join(", ")}; got ${JSON.stringify(rule)}`);
    return rule;
  });
}

function expectRules(value: unknown, at: string, file: string): Rule[] | undefined {
  return value === undefined ? undefined : rulesOf(expectArray(value, at, file), at, file);
}

function legacyRules(value: unknown, at: string, file: string): Rule[] | undefined {
  return value === undefined ? undefined : rulesOf(optionalList(value, at, file), at, file);
}

function expectProfile(value: unknown, at: string, file: string): Profile | undefined {
  if (value === undefined) return undefined;
  if (value === "hmziq" || value === "core") return value;
  throw new ConfigError(file, `${at} must be "hmziq" or "core"; got ${JSON.stringify(value)}`);
}

function expectEnable(value: unknown, at: string, file: string): Rule[] | undefined {
  const rules = expectRules(value, at, file);
  if (rules === undefined) return undefined;
  for (const rule of rules) {
    if (!optInRules.some((candidate) => candidate === rule)) {
      throw new ConfigError(
        file,
        `${at} only accepts opt-in rules (${optInRules.join(", ")}); got ${JSON.stringify(rule)}`,
      );
    }
  }
  return rules;
}

function expectExempt(value: unknown, at: string, file: string): Record<string, readonly string[]> | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value)) throw new ConfigError(file, `${at} must be an object of rule globs, with "*" for every rule`);
  const out: Record<string, readonly string[]> = {};
  for (const [rule, globs] of Object.entries(value)) {
    if (rule !== "*" && !isRule(rule))
      throw new ConfigError(file, `${at}.${rule} is not a rule; use "*" or ${allRules.join(", ")}`);
    out[rule] = expectArray(globs, `${at}.${rule}`, file);
  }
  return out;
}

function readScope(value: unknown, at: string, file: string): ScopeConfig {
  if (!isRecord(value)) throw new ConfigError(file, `${at} must be an object`);
  unknownKeys(
    value,
    [
      "name",
      "paths",
      "html",
      "stylesheet",
      "defines",
      "ban",
      "kit",
      "profile",
      "enable",
      "rules",
      "exempt",
      "warn",
      "since",
    ],
    at,
    file,
  );
  if (value.paths === undefined) throw new ConfigError(file, `${at}.paths is required`);
  const name = optionalString(value.name, `${at}.name`, file);
  const html = optionalString(value.html, `${at}.html`, file);
  const stylesheet = optionalList(value.stylesheet, `${at}.stylesheet`, file);
  const defines = optionalList(value.defines, `${at}.defines`, file);
  const ban = optionalList(value.ban, `${at}.ban`, file);
  const kit = optionalList(value.kit, `${at}.kit`, file);
  const profile = expectProfile(value.profile, `${at}.profile`, file);
  const enable = expectEnable(value.enable, `${at}.enable`, file);
  const rules = expectRules(value.rules, `${at}.rules`, file);
  const exempt = expectExempt(value.exempt, `${at}.exempt`, file);
  const warn = expectRules(value.warn, `${at}.warn`, file);
  const since = optionalString(value.since, `${at}.since`, file);
  return {
    paths: expectArray(value.paths, `${at}.paths`, file),
    ...(name !== undefined ? { name } : {}),
    ...(html !== undefined ? { html } : {}),
    ...(stylesheet !== undefined ? { stylesheet } : {}),
    ...(defines !== undefined ? { defines } : {}),
    ...(ban !== undefined ? { ban } : {}),
    ...(kit !== undefined ? { kit } : {}),
    ...(profile !== undefined ? { profile } : {}),
    ...(enable !== undefined ? { enable } : {}),
    ...(rules !== undefined ? { rules } : {}),
    ...(exempt !== undefined ? { exempt } : {}),
    ...(warn !== undefined ? { warn } : {}),
    ...(since !== undefined ? { since } : {}),
  };
}

function readConfig(value: unknown, file: string): BrandConfig {
  if (!isRecord(value)) throw new ConfigError(file, "must export a config object; use defineConfig({ ... })");
  unknownKeys(value, ["since", "theme", "scopes"], "", file);
  const since = optionalString(value.since, "since", file);
  const theme = optionalList(value.theme, "theme", file);
  let scopes: ScopeConfig[] | undefined;
  if (value.scopes !== undefined) {
    if (!Array.isArray(value.scopes)) throw new ConfigError(file, "scopes must be an array");
    scopes = value.scopes.map((scope, index) => readScope(scope, `scopes[${index}]`, file));
  }
  return {
    ...(since !== undefined ? { since } : {}),
    ...(theme !== undefined ? { theme } : {}),
    ...(scopes !== undefined ? { scopes } : {}),
  };
}

function readLegacy(brand: Raw, file: string): LegacyConfig {
  unknownKeys(brand, ["check"], "brand", file);
  const check = brand.check;
  if (!isRecord(check)) throw new ConfigError(file, "brand.check must be an object");
  unknownKeys(check, ["exempt", "warn", "stylesheet"], "brand.check", file);
  return {
    exempt: optionalList(check.exempt, "brand.check.exempt", file) ?? [],
    warn: legacyRules(check.warn, "brand.check.warn", file) ?? [],
    stylesheet: optionalList(check.stylesheet, "brand.check.stylesheet", file) ?? [],
  };
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new ConfigError(file, `is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function importConfig(file: string): Promise<unknown> {
  if (file.endsWith(".ts") && !process.features.typescript) {
    throw new ConfigError(
      file,
      "needs Node >=22.18 for TypeScript configs (type stripping is off); upgrade Node or use brand.config.mjs / brand.config.json",
    );
  }
  let loaded: unknown;
  try {
    loaded = await import(pathToFileURL(file).href);
  } catch (error) {
    throw new ConfigError(file, `could not be loaded: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (isRecord(loaded) && "default" in loaded) return loaded.default;
  throw new ConfigError(file, "must export default defineConfig({ ... })");
}

export async function loadConfig(path: string): Promise<LoadedConfig> {
  const file = resolve(path);
  if (!existsSync(file)) throw new ConfigError(file, "does not exist");
  const dir = dirname(file);
  if (basename(file) === "package.json") {
    const pkg = readJson(file);
    if (!isRecord(pkg)) throw new ConfigError(file, "must be a JSON object");
    const brand = pkg.brand;
    if (brand === undefined) throw new ConfigError(file, 'has no "brand" key');
    if (!isRecord(brand)) throw new ConfigError(file, '"brand" must be an object');
    const modern = brand.scopes !== undefined || brand.since !== undefined || brand.theme !== undefined;
    return modern
      ? { path: file, dir, config: readConfig(brand, file) }
      : { path: file, dir, config: {}, legacy: readLegacy(brand, file) };
  }
  if (file.endsWith(".json")) return { path: file, dir, config: readConfig(readJson(file), file) };
  return { path: file, dir, config: readConfig(await importConfig(file), file) };
}

function packageHasBrand(file: string): boolean {
  try {
    const pkg = readJson(file);
    if (!isRecord(pkg)) return false;
    const brand = pkg.brand;
    if (!isRecord(brand)) return false;
    return (
      brand.check !== undefined || brand.scopes !== undefined || brand.since !== undefined || brand.theme !== undefined
    );
  } catch {
    return false;
  }
}

function statsAt(path: string) {
  try {
    return statSync(path);
  } catch {
    return undefined;
  }
}

export function findConfigPath(start: string, cwd = process.cwd()): string | null {
  let dir = resolve(cwd, start);
  if (statsAt(dir)?.isFile()) dir = dirname(dir);
  for (;;) {
    for (const name of configNames) {
      const file = join(dir, name);
      if (existsSync(file)) return file;
    }
    const pkg = join(dir, "package.json");
    if (existsSync(pkg) && packageHasBrand(pkg)) return pkg;
    if (existsSync(join(dir, ".git"))) return null;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function findConfig(start: string, cwd = process.cwd()): Promise<LoadedConfig | null> {
  const path = findConfigPath(start, cwd);
  return path === null ? Promise.resolve(null) : loadConfig(path);
}

function listOf(value: string | readonly string[] | undefined): readonly string[] {
  if (value === undefined) return [];
  return typeof value === "string" ? [value] : value;
}

function resolvedRules(scope: ScopeConfig): Rule[] {
  const rules = scope.rules !== undefined ? [...scope.rules] : [...profiles[scope.profile ?? "hmziq"]];
  for (const rule of scope.enable ?? []) if (!rules.includes(rule)) rules.push(rule);
  return rules;
}

function resolvedExempt(scope: ScopeConfig, theme: readonly string[]): Record<string, readonly string[]> {
  const out: Record<string, readonly string[]> = {};
  for (const [rule, globs] of Object.entries(scope.exempt ?? {})) out[rule] = [...globs];
  if (theme.length > 0) out.colors = [...(out.colors ?? []), ...theme];
  return out;
}

function kitEntry(entry: string, dir: string): string {
  const eq = entry.indexOf("=");
  if (eq > 0 && !/^[./]/.test(entry)) return `${entry.slice(0, eq)}=${resolve(dir, entry.slice(eq + 1))}`;
  return resolve(dir, entry);
}

export function resolveScopes(loaded: LoadedConfig): ResolvedScope[] {
  const theme = listOf(loaded.config.theme);
  return (loaded.config.scopes ?? []).map((scope, index) => {
    const rules = resolvedRules(scope);
    const since = scope.since ?? loaded.config.since;
    const stylesheet = listOf(scope.stylesheet).map((path) => resolve(loaded.dir, path));
    const classesExplicit = scope.rules !== undefined && scope.rules.includes("classes");
    return {
      name: scope.name ?? `scope-${index + 1}`,
      dir: loaded.dir,
      config: loaded.path,
      paths: scope.paths.map((path) => resolve(loaded.dir, path)),
      ...(scope.html !== undefined ? { html: resolve(loaded.dir, scope.html) } : {}),
      stylesheet,
      defines: listOf(scope.defines).map((path) => resolve(loaded.dir, path)),
      ban: scope.ban ?? [],
      kit: listOf(scope.kit).map((entry) => kitEntry(entry, loaded.dir)),
      rules,
      classesExplicit,
      sourceRules: rules.filter((rule): rule is SourceRule => sourceRules.some((candidate) => candidate === rule)),
      htmlRules: rules.filter((rule): rule is HtmlRule => htmlRules.some((candidate) => candidate === rule)),
      exempt: resolvedExempt(scope, theme),
      warn: scope.warn ?? [],
      ...(since !== undefined ? { since } : {}),
    };
  });
}

export function missingStylesheet(paths: readonly string[]): string | undefined {
  return paths.find((path) => !existsSync(path) || !statSync(path).isFile());
}

export function scopeExemption(scope: ResolvedScope): (file: string, rule: Rule) => boolean {
  const cache = new Map<string, (file: string, rule: Rule) => boolean>();
  return (file, rule) => {
    let test = cache.get(rule);
    if (test === undefined) {
      const globs = [...(scope.exempt["*"] ?? []), ...(scope.exempt[rule] ?? [])];
      test = exemption(globs, scope.dir);
      cache.set(rule, test);
    }
    return test(file, rule);
  };
}

export function defineConfig(config: BrandConfig): BrandConfig {
  return config;
}
