import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";

export const NOT_YET = "not yet";
export const REGISTRY_BASE = "https://hmziqrs.github.io/brand";

export type Seed = { name: string; files: string[] };
export type Versions = Record<string, string | undefined>;
export type GraphEntry = { kitImports: Set<string>; externals: Set<string> };
export type Graph = Map<string, GraphEntry>;
export type Item = { name: string; files: string[]; registryDependencies: string[]; dependencies: string[] };
export type BuildConfig = {
  srcRoot: string;
  codeExtensions: string[];
  exclude: (file: string) => unknown;
  versions: Versions;
  catchAllName: (file: string) => string;
  baseSeeds: Seed[];
  pieceSeeds: Seed[];
  stockSeeds: Seed[];
  finalSeeds?: Seed[];
};

export const kebab = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

export const serializeJson = (value: unknown): string => JSON.stringify(value, null, "\t") + "\n";

export function writeJson(path: string, value: unknown): void {
  writeFileSync(path, serializeJson(value));
}

export const rel = (root: string, file: string): string => relative(root, file).split("\\").join("/");
export const abs = (root: string, relPath: string): string => join(root, ...relPath.split("/"));

export function walkFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkFiles(path, out);
    else out.push(path);
  }
  return out;
}

export function stripBlockComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

export function blankTemplateLiterals(source: string): string {
  let out = "";
  let i = 0;
  const keepVerbatim = (close: string): void => {
    const at = source.indexOf(close, i);
    const stop = at === -1 ? source.length : at + close.length;
    out += source.slice(i, stop);
    i = stop;
  };
  const keepString = (quote: string): void => {
    let j = i + 1;
    while (j < source.length && source[j] !== quote) j += source[j] === "\\" ? 2 : 1;
    const stop = Math.min(j + 1, source.length);
    out += source.slice(i, stop);
    i = stop;
  };
  const interpolationEnd = (): number => {
    let depth = 0;
    let j = i;
    while (j < source.length) {
      const c = source[j];
      if (c === '"' || c === "'" || c === "`") {
        j += 1;
        while (j < source.length && source[j] !== c) j += source[j] === "\\" ? 2 : 1;
      } else if (c === "{") depth += 1;
      else if (c === "}" && --depth === 0) return j;
      j += 1;
    }
    return source.length;
  };
  while (i < source.length) {
    const c = source[i];
    if (c === "/" && source[i + 1] === "/") {
      const at = source.indexOf("\n", i);
      const stop = at === -1 ? source.length : at;
      out += source.slice(i, stop);
      i = stop;
    } else if (c === "<" && source[i + 1] === "!") keepVerbatim("-->");
    else if (c === '"' || c === "'") keepString(c);
    else if (c === "`") {
      out += " ";
      i += 1;
      const consume = (): void => {
        while (i < source.length && source[i] !== "`") {
          if (source[i] === "\\") i += 2;
          else if (source[i] === "$" && source[i + 1] === "{") {
            const end = interpolationEnd();
            out += blankTemplateLiterals(source.slice(i, end + 1));
            i = end + 1;
          } else i += 1;
        }
      };
      consume();
      out += " ";
      i += 1;
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}

export const KIT_PREFIXES = ["#brand/", "$brand/"] as const;
const kitPrefix = (spec: string): string | undefined => KIT_PREFIXES.find((p) => spec.startsWith(p));

export function resolveImport(spec: string, fromFile: string, srcRoot: string): string | null {
  let base: string;
  const prefix = kitPrefix(spec);
  if (prefix) base = join(srcRoot, spec.slice(prefix.length));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null;

  const tries = [
    base,
    `${base}.ts`,
    `${base}.js`,
    `${base}.svelte`,
    `${base}.astro`,
    `${base}.css`,
    base.replace(/\.js$/, ".ts"),
    join(base, "index.ts"),
    join(base, "index.js"),
  ];
  for (const t of tries) if (existsSync(t) && statSync(t).isFile()) return t;
  return null;
}

function addImports(
  file: string,
  entry: { kitImports: Set<string>; externals: Set<string> },
  srcRoot: string,
  importPattern: RegExp,
) {
  const source = blankTemplateLiterals(stripBlockComments(readFileSync(file, "utf8")));
  for (const match of source.matchAll(importPattern)) {
    const spec = match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5];
    if (!spec) continue;
    const resolved = resolveImport(spec, file, srcRoot);
    if (resolved && resolved !== file) entry.kitImports.add(resolved);
    else if (!resolved && !spec.startsWith(".") && !kitPrefix(spec)) entry.externals.add(spec);
  }
}

export function buildGraph(
  srcRoot: string,
  { codeExtensions, exclude = () => false }: { codeExtensions: string[]; exclude?: (file: string) => unknown },
): Graph {
  const graph: Graph = new Map();
  for (const file of walkFiles(srcRoot)) {
    if (!codeExtensions.some((e) => file.endsWith(e))) continue;
    if (exclude(file)) continue;
    graph.set(file, { kitImports: new Set(), externals: new Set() });
  }

  const importPattern =
    /(?:import|export)[^'"`]*from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|@import\s+["']([^"']+)["']|@plugin\s+["']([^"']+)["']|(?<![@\w])import\s+["']([^"']+)["']/g;
  for (const [file, entry] of graph) addImports(file, entry, srcRoot, importPattern);
  return graph;
}

const SKIP_EXTERNALS: Set<string> = new Set([
  "svelte",
  "svelte/elements",
  "svelte/reactivity",
  "astro",
  "astro/types",
  "astro:content",
  "astro:transitions/client",
  "astro:env/client",
  "tailwindcss",
  "tw-animate-css",
]);

function packageName(spec: string): string {
  if (spec.startsWith("@lucide/svelte")) return "@lucide/svelte";
  if (spec.startsWith("@lucide/astro")) return "@lucide/astro";
  if (spec.startsWith("shiki")) return "shiki";
  if (spec.startsWith("simple-icons")) return "simple-icons";
  if (spec.startsWith("@starwind-ui/")) return "@starwind-ui/astro";
  if (spec.startsWith("shadcn-svelte/")) return "shadcn-svelte";
  return spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : (spec.split("/")[0] ?? spec);
}

function skippable(spec: string): boolean {
  if (SKIP_EXTERNALS.has(spec) || kitPrefix(spec)) return true;
  return (
    spec.startsWith("svelte/") ||
    spec.startsWith("astro:") ||
    spec.startsWith("astro/") ||
    spec.startsWith("virtual:") ||
    spec.startsWith("$app/") ||
    spec.startsWith("$paraglide/")
  );
}

export function npmDependencies(externals: Set<string>, versions: Versions): string[] {
  const scoped = (spec: string, name: string): { spec: string; name: string; version: string | undefined } => ({
    spec,
    name,
    version: versions[name],
  });
  const deps = new Set<string>();
  for (const spec of externals) {
    if (skippable(spec)) continue;
    if (spec.startsWith("@hmziqrs/brand-core")) {
      deps.add(`@hmziqrs/brand-core@${versions.core}`);
      if (spec.startsWith("@hmziqrs/brand-core/motion/scenes") && versions.three) {
        deps.add(`three@${versions.three}`);
      }
      continue;
    }
    const name = packageName(spec);
    const { version } = scoped(spec, name);
    if (!version) {
      throw new Error(
        `No version known for "${name}" (imported as "${spec}"). Add it to the kit's package.json dependencies and re-run.`,
      );
    }
    deps.add(`${name}@${version}`);
  }
  return [...deps].sort();
}

export function claimFiles(
  graph: Graph,
  seeds: Seed[],
  catchAllName: (file: string) => string,
): { owner: Map<string, string>; items: Map<string, Set<string>> } {
  const owner = new Map<string, string>();
  const items = new Map<string, Set<string>>();

  const claim = (name: string, file: string): boolean => {
    if (owner.has(file)) return false;
    owner.set(file, name);
    let set = items.get(name);
    if (!set) {
      set = new Set();
      items.set(name, set);
    }
    set.add(file);
    return true;
  };

  for (const seed of seeds) for (const file of seed.files) claim(seed.name, file);

  for (const seed of seeds) {
    const queue = [...seed.files];
    const enqueue = (file: string): void => {
      const node = graph.get(file);
      if (!node) return;
      for (const next of node.kitImports) if (claim(seed.name, next)) queue.push(next);
    };
    while (queue.length) {
      const file = queue.shift();
      if (file) enqueue(file);
    }
  }

  const catchAlls = new Map<string, string[]>();
  for (const file of graph.keys()) {
    if (owner.has(file)) continue;
    const name = catchAllName(file);
    let list = catchAlls.get(name);
    if (!list) {
      list = [];
      catchAlls.set(name, list);
    }
    list.push(file);
  }
  for (const [name, files] of catchAlls) for (const file of files) claim(name, file);

  return { owner, items };
}

export function buildItems(config: BuildConfig): Item[] {
  const graph = buildGraph(config.srcRoot, config);
  const seeds = [...config.baseSeeds, ...config.pieceSeeds, ...config.stockSeeds, ...(config.finalSeeds ?? [])];
  const { owner, items } = claimFiles(graph, seeds, config.catchAllName);

  const built: Item[] = [];
  for (const [name, files] of items) {
    const sorted = [...files].sort();
    const registryDependencies = new Set<string>();
    for (const imported of sorted.flatMap((file) => [...(graph.get(file)?.kitImports ?? [])])) {
      const target = owner.get(imported);
      if (target && target !== name) registryDependencies.add(target);
    }
    const externals = new Set<string>();
    for (const file of sorted) for (const e of graph.get(file)?.externals ?? []) externals.add(e);
    built.push({
      name,
      files: sorted.map((f) => rel(config.srcRoot, f)),
      registryDependencies: [...registryDependencies].sort(),
      dependencies: npmDependencies(externals, config.versions),
    });
  }
  built.sort((a, b) => a.name.localeCompare(b.name));
  const cycle = findCycle(built);
  if (cycle) {
    const why = cycle.slice(0, -1).map((from, i) => {
      const to = cycle[i + 1];
      const edges: string[] = [];
      for (const file of items.get(from) ?? []) {
        for (const imported of graph.get(file)?.kitImports ?? []) {
          if (owner.get(imported) === to)
            edges.push(`${rel(config.srcRoot, file)} -> ${rel(config.srcRoot, imported)}`);
        }
      }
      return `  ${from} -> ${to}: ${edges.join(", ")}`;
    });
    throw new Error(
      `registry dependency cycle: ${cycle.join(" -> ")}\n${why.join("\n")}\nThe registry CLIs never finish installing a cycle; move the piece that owns the shared file earlier in packages/brand-roster/pieces.json, or roster the shared file as its own piece.`,
    );
  }
  return built;
}

export function findCycle(items: Item[]): string[] | null {
  const deps = new Map(items.map((i) => [i.name, i.registryDependencies]));
  const done = new Set<string>();
  const path: string[] = [];
  const visit = (name: string): string[] | null => {
    const at = path.indexOf(name);
    if (at > -1) return [...path.slice(at), name];
    if (done.has(name)) return null;
    path.push(name);
    for (const d of deps.get(name) ?? []) {
      const found = visit(d);
      if (found) return found;
    }
    path.pop();
    done.add(name);
    return null;
  };
  for (const name of deps.keys()) {
    const found = visit(name);
    if (found) return found;
  }
  return null;
}
