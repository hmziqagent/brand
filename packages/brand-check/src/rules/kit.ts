import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";
import picomatch from "picomatch";
import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";

export type KitMap = { prefixes: [string, string][]; dirs: string[]; keys: Set<string> };

const primitive = /\.(?:svelte|astro|tsx|ts)$/;
const skipped = /\.(?:stories|test|spec)\.|\.d\.ts$/;
const importSpec = /(?:\bfrom\s+|\bimport\s*\(?\s*|@import\s+(?:url\()?\s*)["']([^"']+)["']/g;
const sourceDirective = /@source\s+["']([^"']+)["']/g;
const importDirective = /@import\s+["']([^"']+)["']/g;
const EXTENSIONS = [".svelte", ".ts", ".js", ".astro", ".tsx"];

const lastTwo = (file: string): string => file.split(sep).slice(-2).join("/");
const inside = (file: string, folder: string): boolean => file === folder || file.startsWith(folder + sep);

function primitivesIn(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) primitivesIn(path, out);
    else if (primitive.test(name) && !skipped.test(name)) out.push(path);
  }
  return out;
}

function rosterFiles(file: string): string[] {
  const data = JSON.parse(readFileSync(file, "utf8")) as { pieces?: { svelteFile?: unknown; astroFile?: unknown }[] };
  return (data.pieces ?? [])
    .flatMap((piece) => [piece.svelteFile, piece.astroFile])
    .filter((path): path is string => typeof path === "string" && primitive.test(path));
}

export function kitMap(entries: readonly string[], cwd: string): KitMap {
  const map: KitMap = { prefixes: [], dirs: [], keys: new Set() };
  for (const entry of entries) {
    const eq = entry.indexOf("=");
    const named = eq > 0 && !/^[./]/.test(entry);
    const dir = resolve(cwd, named ? entry.slice(eq + 1) : entry);
    if (named) map.prefixes.push([entry.slice(0, eq), dir]);
    if (dir.endsWith(".json")) {
      for (const path of rosterFiles(dir)) map.keys.add(lastTwo(path));
      continue;
    }
    map.dirs.push(dir);
    for (const path of primitivesIn(dir)) map.keys.add(lastTwo(path));
  }
  map.prefixes.sort((a, b) => b[0].length - a[0].length);
  return map;
}

export function kitShadow(file: string, map: KitMap): Finding[] {
  if (map.keys.size === 0 || map.dirs.some((dir) => inside(file, dir))) return [];
  const name = basename(file);
  if (name.startsWith("index.")) return [];
  const key = lastTwo(file);
  if (!map.keys.has(key)) return [];
  return [
    {
      rule: "kit-shadow",
      file,
      line: 1,
      message: `${key} copies a kit primitive; import it from the kit instead of keeping a local copy`,
      snippet: key,
    },
  ];
}

function resolveFile(base: string): string | null {
  const stem = base.replace(/\.m?js$/, "");
  const candidates = [
    base,
    ...EXTENSIONS.map((ext) => base + ext),
    ...EXTENSIONS.map((ext) => stem + ext),
    ...EXTENSIONS.map((ext) => join(base, `index${ext}`)),
  ];
  return candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

function resolveImport(spec: string, from: string, map: KitMap): string | null {
  const clean = spec.replace(/[?#].*$/, "");
  if (clean.startsWith(".")) return resolveFile(resolve(dirname(from), clean));
  for (const [prefix, dir] of map.prefixes)
    if (clean === prefix || clean.startsWith(`${prefix}/`)) return resolveFile(join(dir, clean.slice(prefix.length)));
  return null;
}

const inKit = (file: string, map: KitMap): boolean => map.dirs.some((dir) => inside(file, dir));

function coverage(sheets: readonly string[]): (file: string) => boolean {
  const tests: ((file: string) => boolean)[] = [];
  const seen = new Set<string>();
  const visit = (sheet: string) => {
    if (seen.has(sheet) || !existsSync(sheet)) return;
    seen.add(sheet);
    const text = readFileSync(sheet, "utf8");
    for (const match of text.matchAll(sourceDirective)) {
      const path = resolve(dirname(sheet), match[1] ?? "");
      if (existsSync(path) && statSync(path).isDirectory()) tests.push((file) => inside(file, path));
      else tests.push(picomatch(path));
    }
    for (const match of text.matchAll(importDirective))
      if ((match[1] ?? "").startsWith(".")) visit(resolve(dirname(sheet), match[1] ?? ""));
  };
  for (const sheet of sheets) visit(resolve(sheet));
  return (file) => tests.some((test) => test(file));
}

type Origin = { file: string; line: number; spec: string };

function kitOrigins(files: readonly string[], contents: ReadonlyMap<string, string>, map: KitMap): Map<string, Origin> {
  const origin = new Map<string, Origin>();
  const queue: string[] = [];
  const reach = (target: string, at: Origin) => {
    if (origin.has(target)) return;
    origin.set(target, at);
    queue.push(target);
  };
  for (const file of files) {
    if (inKit(file, map)) continue;
    const text = contents.get(file) ?? "";
    for (const match of text.matchAll(importSpec)) {
      const spec = match[1] ?? "";
      const target = resolveImport(spec, file, map);
      if (target !== null && inKit(target, map)) reach(target, { file, line: lineAt(text, match.index ?? 0), spec });
    }
  }
  for (const next of queue) {
    const at = origin.get(next) as Origin;
    for (const match of readFileSync(next, "utf8").matchAll(importSpec)) {
      const target = resolveImport(match[1] ?? "", next, map);
      if (target !== null && inKit(target, map)) reach(target, at);
    }
  }
  return origin;
}

export function sourcesFindings(
  files: readonly string[],
  contents: ReadonlyMap<string, string>,
  map: KitMap,
  sheets: readonly string[],
): Finding[] {
  if (map.dirs.length === 0 || sheets.length === 0) return [];
  const covered = coverage(sheets);
  const findings: Finding[] = [];
  for (const [target, at] of kitOrigins(files, contents, map))
    if (!covered(target))
      findings.push({
        rule: "sources",
        file: at.file,
        line: at.line,
        message: `${basename(target)} is a kit file no @source in the stylesheet covers; its classes will not be generated`,
        snippet: at.spec,
      });
  return findings;
}
