import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

type TwinPiece = { name: string; svelteFile: string; astroFile?: string; astro: string; pattern?: boolean };

const MESSAGE_IMPORT = /from\s*["']\$paraglide\/messages\/(brandkit_[a-z0-9_]+)\.js["']/g;
const KIT_IMPORT = /from\s*["']((?:\.{1,2}|\$brand|#brand)\/[^"']+\.(?:svelte|astro|ts|js))["']/g;

type Kit = { alias: string; dir: string; stop: Set<string>; home?: string };

const STOCK = /\/(?:ui|starwind)\/[^/]+\//;

function stock(path: string, kit: Kit): boolean {
  const folder = STOCK.exec(path)?.[0];
  return folder !== undefined && !(kit.home ?? "").includes(folder);
}

function target(spec: string, from: string, kit: Kit): string | null {
  const path = spec.startsWith(kit.alias + "/")
    ? join(kit.dir, spec.slice(kit.alias.length + 1))
    : spec.startsWith(".")
      ? resolve(dirname(from), spec)
      : null;
  if (path === null) return null;
  if (existsSync(path)) return path;
  const ts = path.replace(/\.js$/, ".ts");
  return existsSync(ts) ? ts : null;
}

function collect(path: string, seen: Set<string>, keys: Set<string>, kit: Kit): void {
  if (seen.has(path) || !existsSync(path)) return;
  seen.add(path);
  const source = readFileSync(path, "utf8");
  for (const match of source.matchAll(MESSAGE_IMPORT)) if (match[1]) keys.add(match[1]);
  for (const match of source.matchAll(KIT_IMPORT)) {
    const next = target(match[1] ?? "", path, kit);
    if (next !== null && !kit.stop.has(next) && !stock(next, kit)) collect(next, seen, keys, kit);
  }
}

export function messageKeys(path: string, kit: Kit = { alias: "", dir: dirname(path), stop: new Set() }): Set<string> {
  const keys = new Set<string>();
  collect(path, new Set(), keys, kit);
  return keys;
}

export function twinMessageProblems(
  piece: TwinPiece,
  root: string,
  notYet: string,
  roster: readonly TwinPiece[] = [],
): string[] {
  if (piece.svelteFile === notYet || piece.astro === notYet || piece.pattern === true) return [];
  if (piece.svelteFile.endsWith(".stories.svelte")) return [];
  const svelteDir = join(root, "packages/brand-svelte/src/lib");
  const astroDir = join(root, "packages/brand-astro/src");
  const astroPath = (p: TwinPiece) => join(astroDir, p.astroFile ?? p.svelteFile.replace(/\.svelte$/, ".astro"));
  const svelteFile = join(svelteDir, piece.svelteFile);
  const astroFile = astroPath(piece);
  const others = roster.filter((p) => p.name !== piece.name && p.svelteFile !== piece.svelteFile);
  const svelte = messageKeys(svelteFile, {
    alias: "$brand",
    dir: svelteDir,
    home: svelteFile,
    stop: new Set(others.map((p) => join(svelteDir, p.svelteFile)).filter((p) => p !== svelteFile)),
  });
  const astro = messageKeys(astroFile, {
    alias: "#brand",
    dir: astroDir,
    home: astroFile,
    stop: new Set(others.map(astroPath).filter((p) => p !== astroFile)),
  });
  const onlySvelte = [...svelte].filter((key) => !astro.has(key));
  const onlyAstro = [...astro].filter((key) => !svelte.has(key));
  const problems: string[] = [];
  if (onlySvelte.length)
    problems.push(
      `${piece.name}: the Astro twin does not render message ${onlySvelte.join(", ")} that the Svelte twin does`,
    );
  if (onlyAstro.length)
    problems.push(
      `${piece.name}: the Svelte twin does not render message ${onlyAstro.join(", ")} that the Astro twin does`,
    );
  return problems;
}
