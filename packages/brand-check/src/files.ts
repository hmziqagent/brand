import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import picomatch from "picomatch";
import type { Exemption, Rule } from "./types.ts";

export const sourceExtensions = /\.(tsx?|css|astro|svelte)$/;
export const commentExtensions = /\.(?:[cm]?[jt]sx?|css|astro|svelte|html)$/;

export class MissingRootError extends Error {
  readonly code = "ENOENT";
  readonly missing: readonly string[];

  constructor(missing: readonly string[]) {
    super(`Scan root missing: ${missing.join(", ")}`);
    this.missing = missing;
  }
}

const defaultIgnores = new Set([
  "node_modules",
  "dist",
  "build",
  "coverage",
  ".astro",
  ".wrangler",
  ".svelte-kit",
  "vendor",
]);

const ignored = (file: string, root: string): boolean => {
  const rel = relative(root, file);
  return (
    rel.endsWith(".d.ts") || rel.split(sep).some((segment) => segment.startsWith(".") || defaultIgnores.has(segment))
  );
};

export async function collect(
  roots: readonly string[],
  accept: (file: string) => boolean,
  cwd: string,
): Promise<string[]> {
  const missing: string[] = [];
  const found: string[] = [];
  for (const root of roots.map((r) => resolve(cwd, r))) {
    const info = await stat(root).catch(() => null);
    if (info === null) missing.push(root);
    else if (info.isFile()) found.push(root);
    else await discover(root, accept, found);
  }
  if (missing.length > 0) throw new MissingRootError(missing);
  return found;
}

type Walk = { accept: (file: string) => boolean; out: string[]; root: string };

async function discover(root: string, accept: (file: string) => boolean, out: string[]): Promise<void> {
  const names = gitNames(root);
  if (names === null || names.length === 0) {
    await walk(root, { accept, out, root });
    return;
  }
  for (const name of names) {
    const file = resolve(root, name);
    if (existsSync(file) && !ignored(file, root) && accept(file)) out.push(file);
  }
}

function gitNames(root: string): string[] | null {
  if (ignoredRoot(root)) return null;
  try {
    return git(root, ["ls-files", "-co", "--exclude-standard", "-z"])
      .split("\0")
      .filter((name) => name !== "")
      .sort();
  } catch {
    return null;
  }
}

function ignoredRoot(root: string): boolean {
  try {
    git(root, ["check-ignore", "--no-index", "-q", "."]);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(
  path: string,
  entry: { isSymbolicLink(): boolean; isDirectory(): boolean },
): Promise<boolean> {
  if (!entry.isSymbolicLink()) return entry.isDirectory();
  return (await stat(path).catch(() => null))?.isDirectory() ?? false;
}

const selfIgnored = (dir: string): boolean => {
  const file = join(dir, ".gitignore");
  if (!existsSync(file)) return false;
  return readFileSync(file, "utf8")
    .split("\n")
    .some((rule) => rule.trim() === "*");
};

async function walk(dir: string, state: Walk): Promise<void> {
  if (dir !== state.root && selfIgnored(dir)) return;
  const entries = (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (ignored(path, state.root)) continue;
    if (await isDirectory(path, entry)) await walk(path, state);
    else if (state.accept(path)) state.out.push(path);
  }
}

export function exemption(exempt: Exemption | undefined, cwd: string): (file: string, rule: Rule) => boolean {
  if (exempt === undefined) return () => false;
  if (typeof exempt === "function") return exempt;
  const tests = exempt.map((glob) => {
    const negated = glob.startsWith("!");
    return { negated, match: picomatch(negated ? glob.slice(1) : glob, { dot: true }) };
  });
  return (file) => {
    const rel = toPosix(isAbsolute(file) ? relative(cwd, file) : file);
    const abs = toPosix(resolve(cwd, file));
    let out = false;
    for (const { negated, match } of tests) if (match(rel) || match(abs)) out = !negated;
    return out;
  };
}

export const toPosix = (path: string): string => (sep === "/" ? path : path.split(sep).join("/"));

const git = (cwd: string, args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 });

export function changedSince(rev: string, cwd: string): Set<string> {
  const top = git(cwd, ["rev-parse", "--show-toplevel"]).trim();
  const names = [
    ...git(top, ["diff", "--name-only", "-z", rev, "--"]).split("\0"),
    ...git(top, ["ls-files", "-z", "--others", "--exclude-standard"]).split("\0"),
  ];
  return new Set(names.filter((name) => name !== "").map((name) => resolve(top, name)));
}

export function sourceAt(rev: string, file: string): string {
  try {
    return git(dirname(file), ["show", `${rev}:./${basename(file)}`]);
  } catch {
    return "";
  }
}

const binCache = new Map<string, readonly string[]>();

function binTargets(dir: string): readonly string[] {
  const cached = binCache.get(dir);
  if (cached !== undefined) return cached;
  const pkgPath = join(dir, "package.json");
  let targets: readonly string[];
  if (existsSync(pkgPath)) {
    targets = readBinField(dir, pkgPath);
  } else {
    const parent = dirname(dir);
    targets = parent === dir ? [] : binTargets(parent);
  }
  binCache.set(dir, targets);
  return targets;
}

function readBinField(dir: string, pkgPath: string): readonly string[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(pkgPath, "utf8"));
    if (typeof parsed !== "object" || parsed === null || !("bin" in parsed)) return [];
    const { bin } = parsed;
    if (typeof bin === "string") return [resolve(dir, bin)];
    if (typeof bin === "object" && bin !== null) {
      return Object.values(bin)
        .filter((v): v is string => typeof v === "string")
        .map((target) => resolve(dir, target));
    }
    return [];
  } catch {
    return [];
  }
}

export const isBin = (file: string): boolean => binTargets(dirname(file)).includes(file);

export function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) if (source.charCodeAt(i) === 10) line++;
  return line;
}
