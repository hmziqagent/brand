import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { twinMessageProblems } from "./parity-messages.ts";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isNonEmpty, isRecord, loadRoster, NOT_YET, type Piece } from "./parity-roster.ts";
import { checkRootSurface } from "./parity-roots.ts";
import { blankTemplateLiterals, stripBlockComments } from "./registry-lib.ts";

type Kits = {
  svelteStories: Set<string>;
  astroGallery: Set<string>;
  svelteRegistry: Set<string>;
  astroRegistry: Set<string>;
  propsSource: string;
};

const root = fileURLToPath(new URL("..", import.meta.url));
const at = (rel: string): string => join(root, rel);
const problems: string[] = [];

function* walk(dir: string): Generator<string> {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const sanitize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/['‘’]/g, "")
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/, "");

function metaTitleEnd(source: string, start: number): number {
  let depth = 0;
  for (let i = start + 10; i < source.length; i++) {
    if (source[i] === "(") depth++;
    else if (source[i] === ")" && --depth === 0) return i;
  }
  return -1;
}

function metaTitle(source: string): string | undefined {
  const inline = /\btitle:\s*['"](.+?)['"]/.exec(source)?.[1];
  if (inline !== undefined) return inline;
  const start = source.indexOf("defineMeta(");
  const end = start === -1 ? -1 : metaTitleEnd(source, start);
  if (end === -1 || !/\btitle\s*[,}:]/.test(source.slice(start, end))) return undefined;
  return /\bconst\s+title\s*=\s*(['"])(.+?)\1/.exec(source)?.[2];
}

function collectSvelteStories(): Set<string> {
  const ids = new Set<string>();
  for (const file of walk(at("packages/brand-svelte/src/lib"))) {
    if (!file.endsWith(".stories.svelte")) continue;
    const source = readFileSync(file, "utf8");
    const title = metaTitle(source);
    if (title === undefined) {
      problems.push(`Svelte story file ${file.slice(root.length)} has no title, so it cannot belong to a roster piece`);
      continue;
    }
    for (const m of source.matchAll(/<Story\s[^>]*\bname=\{?['"](.+?)['"]/g)) {
      if (m[1] !== undefined) ids.add(`${sanitize(title)}--${sanitize(m[1])}`);
    }
  }
  return ids;
}

function collectAstroAnchors(): Set<string> {
  const anchors = new Set<string>();
  for (const file of walk(at("boilerplates/astro-app/src/pages/kit"))) {
    if (!file.endsWith(".astro")) continue;
    for (const m of readFileSync(file, "utf8").matchAll(/\bid=\{?['"]piece-([\w-]+)['"]/g)) {
      if (m[1] !== undefined) anchors.add(m[1]);
    }
  }
  return anchors;
}

function collectRegistry(path: string): Set<string> {
  const file = at(path);
  if (!existsSync(file)) return new Set();
  const doc: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!isRecord(doc) || !Array.isArray(doc.items)) return new Set();
  return new Set(
    doc.items
      .filter(isRecord)
      .map((item) => item.name)
      .filter(isNonEmpty),
  );
}

function checkTwinProps(piece: Piece, props: string): void {
  const twins: readonly [string, string][] = [
    ["Svelte", at(join("packages/brand-svelte/src/lib", piece.svelteFile))],
    ["Astro", at(join("packages/brand-astro/src", piece.astroFile ?? piece.svelteFile.replace(/\.svelte$/, ".astro")))],
  ];
  for (const [kit, path] of twins) {
    const src = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (!new RegExp(`\\b${props}\\b`).test(src) || !src.includes("@hmziqrs/brand-core/props"))
      problems.push(`${piece.name}: ${kit} twin does not use ${props} from @hmziqrs/brand-core/props`);
  }
}

const isStock = (piece: Piece): boolean =>
  piece.svelteFile.startsWith("ui/") && (piece.astroFile ?? "").startsWith("starwind/");

function checkProps(piece: Piece, propsSource: string): void {
  const both = piece.svelteItem !== NOT_YET && piece.astroItem !== NOT_YET;
  if (piece.props === undefined) {
    if (both && !isStock(piece))
      problems.push(
        `${piece.name}: a piece in both kits needs a shared props type in @hmziqrs/brand-core/props ("props" in the roster)`,
      );
    return;
  }
  if (!both) problems.push(`${piece.name}: a props contract needs both twins`);
  if (!new RegExp(`export type ${piece.props}\\b`).test(propsSource))
    problems.push(`${piece.name}: ${piece.props} is not exported from packages/brand-core/src/props.ts or src/props/`);
  checkTwinProps(piece, piece.props);
}

function checkPattern(piece: Piece, roster: readonly Piece[], isStory: boolean): void {
  if (piece.pattern !== true) return;
  if (!isStory) {
    problems.push(`${piece.name}: marked pattern but svelteFile is not a story`);
    return;
  }
  const base = basename(piece.svelteFile, ".stories.svelte");
  const component = join(dirname(piece.svelteFile), `${base}.svelte`);
  if (
    existsSync(at(join("packages/brand-svelte/src/lib", component))) &&
    !roster.some((o) => o !== piece && o.svelteFile === component)
  ) {
    problems.push(`${piece.name}: marked pattern but ${base}.svelte exists next to its story`);
  }
}

function checkSvelteKit(piece: Piece, kits: Kits): void {
  if (piece.pending === "svelte") return;
  if (!existsSync(at(join("packages/brand-svelte/src/lib", piece.svelteFile))))
    problems.push(`${piece.name}: missing from the Svelte kit (${piece.svelteFile})`);
  if (piece.svelte !== null && piece.svelte !== NOT_YET && !kits.svelteStories.has(piece.svelte))
    problems.push(`${piece.name}: no Svelte story ${piece.svelte}`);
  if (piece.svelteItem !== NOT_YET && !kits.svelteRegistry.has(piece.svelteItem))
    problems.push(`${piece.name}: no Svelte registry item ${piece.svelteItem}`);
}

function checkAstroFile(piece: Piece): void {
  const astroFile = piece.astroFile ?? piece.svelteFile.replace(/\.svelte$/, ".astro");
  if (astroFile === NOT_YET || astroFile.endsWith(".stories.astro")) return;
  if (!existsSync(at(join("packages/brand-astro/src", astroFile))))
    problems.push(`${piece.name}: missing from the Astro kit (${astroFile})`);
}

function checkAstroKit(piece: Piece, kits: Kits): void {
  const asNo = piece.astroItem === NOT_YET;
  if (piece.pending === "astro" || (piece.decision !== undefined && asNo)) return;
  checkAstroFile(piece);
  if (piece.astro !== NOT_YET && !kits.astroGallery.has(piece.astro.replace(/^piece-/, "")))
    problems.push(`${piece.name}: no Astro gallery anchor ${piece.astro}`);
  if (!asNo && !kits.astroRegistry.has(piece.astroItem))
    problems.push(`${piece.name}: no Astro registry item ${piece.astroItem}`);
}

const isAppBlock = (piece: Piece): boolean =>
  piece.group === "app" && (piece.astroFile ?? piece.svelteFile).startsWith("blocks/app/");

const hasReason = (piece: Piece): boolean => piece.pending !== undefined || piece.decision !== undefined;
const hasBothReasons = (piece: Piece): boolean => piece.pending !== undefined && piece.decision !== undefined;

function checkPieceRules(piece: Piece, isStory: boolean): void {
  const svNo = piece.svelteItem === NOT_YET;
  const asNo = piece.astroItem === NOT_YET;
  if (isAppBlock(piece) && !asNo)
    problems.push(`${piece.name}: an app block cannot have an Astro twin; app UI is Svelte-only`);
  if (svNo !== asNo && !hasReason(piece))
    problems.push(`${piece.name}: in one kit only; add "pending" (port owed) or "decision" (on purpose)`);
  if (hasBothReasons(piece)) problems.push(`${piece.name}: has both "pending" and "decision"; pick one`);
  checkStoryRules(piece, isStory, svNo && asNo);
}

function checkStoryRules(piece: Piece, isStory: boolean, neither: boolean): void {
  if (!isStory) return;
  if (neither && piece.pattern !== true)
    problems.push(`${piece.name}: svelteFile is a story; point it at the component or mark "pattern": true`);
  if (piece.svelteItem !== NOT_YET)
    problems.push(
      `${piece.name}: svelteFile points at a story but the piece ships as ${piece.svelteItem}; point it at the component`,
    );
}

function checkPiece(piece: Piece, roster: readonly Piece[], kits: Kits): void {
  checkRootSurface(piece, root, problems);
  problems.push(...twinMessageProblems(piece, root, NOT_YET, roster));
  const isStory = piece.svelteFile.endsWith(".stories.svelte");
  checkPieceRules(piece, isStory);
  checkPattern(piece, roster, isStory);
  checkProps(piece, kits.propsSource);
  if (piece.svelteFile === NOT_YET && piece.pending !== "svelte") return;
  checkSvelteKit(piece, kits);
  checkAstroKit(piece, kits);
}

const IMPORT_RE =
  /(?:import|export)[^'"`]*from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|@import\s+["']([^"']+)["']|@plugin\s+["']([^"']+)["']|(?<![@\w])import\s+["']([^"']+)["']/g;

function checkSpec(spec: string, where: string, dir: string): void {
  if (spec.startsWith("$brand")) {
    problems.push(
      `${where}: imports "${spec}"; use "#brand/<path with extension>" (bun scripts/codemods/brand-imports.ts --root ${dir})`,
    );
    return;
  }
  const kit =
    spec.startsWith("#brand/") ||
    (spec.startsWith("@hmziqrs/brand-astro/") && !spec.startsWith("@hmziqrs/brand-astro/integration"));
  const last = spec.replace(/\?.*$/, "").split("/").pop() ?? "";
  if (kit && !/\.[a-z0-9]+$/i.test(last)) problems.push(`${where}: imports "${spec}" without a file extension`);
}

function checkFileImports(file: string, dir: string): void {
  const raw = readFileSync(file, "utf8");
  if (!raw.includes("brand")) return;
  const where = file.slice(root.length);
  for (const m of blankTemplateLiterals(stripBlockComments(raw)).matchAll(IMPORT_RE)) {
    const spec = m.slice(1).find((v) => typeof v === "string" && v !== "");
    if (spec !== undefined) checkSpec(spec, where, dir);
  }
}

function checkImports(): void {
  const importFiles = /\.(astro|ts|tsx|js|mjs|mts|css|md|mdx)$/;
  for (const dir of ["packages/brand-astro/src", "boilerplates/astro-app/src", "apps/site/src"]) {
    for (const file of walk(at(dir)))
      if (importFiles.test(file) && !file.includes("/node_modules/")) checkFileImports(file, dir);
  }
}

const roster = loadRoster(at("packages/brand-roster/pieces.json"), problems);
const buttonPath = "packages/brand-svelte/src/lib/ui/button/button.svelte";
const button = readFileSync(at(buttonPath), "utf8");
if (!button.includes("data-variant"))
  problems.push(`${buttonPath}: no data-variant; the shadcn CLI reverted the brand change, restore it`);
if (button.includes("translate-y-px"))
  problems.push(`${buttonPath}: translate-y-px is back; the shadcn CLI reverted the brand change, remove it`);
for (const dir of [
  "packages/brand-astro/src/blocks/app",
  "boilerplates/astro-app/src/pages/app",
  "boilerplates/astro-app/src/components/app",
  "boilerplates/astro-app/src/lib/app",
  "boilerplates/astro-app/src/actions",
  "boilerplates/astro-app/src/pages/kit/app.astro",
]) {
  if (existsSync(at(dir))) problems.push(`${dir}: the Astro kit has no app layer; app UI is Svelte-only`);
}

const propsDir = at("packages/brand-core/src/props");
const propsFiles = [
  at("packages/brand-core/src/props.ts"),
  ...(existsSync(propsDir)
    ? readdirSync(propsDir)
        .filter((f) => f.endsWith(".ts"))
        .map((f) => join(propsDir, f))
    : []),
];
const kits: Kits = {
  svelteStories: collectSvelteStories(),
  astroGallery: collectAstroAnchors(),
  svelteRegistry: collectRegistry("packages/brand-svelte/registry.json"),
  astroRegistry: collectRegistry("packages/brand-astro/registry.json"),
  propsSource: propsFiles.map((f) => readFileSync(f, "utf8")).join("\n"),
};

const seen = new Set<string>();
for (const piece of roster) {
  if (seen.has(piece.name)) problems.push(`${piece.name}: listed twice in the roster`);
  seen.add(piece.name);
  checkPiece(piece, roster, kits);
}
const rosterTitles = new Set(
  roster.flatMap((p) => (p.svelte !== null && p.svelte !== NOT_YET ? [p.svelte.split("--")[0]] : [])),
);
for (const id of kits.svelteStories)
  if (!rosterTitles.has(id.split("--")[0])) problems.push(`Svelte story ${id} is not in the roster`);
const rosterAnchors = new Set(roster.filter((p) => p.astro !== NOT_YET).map((p) => p.astro.replace(/^piece-/, "")));
for (const anchor of kits.astroGallery)
  if (!rosterAnchors.has(anchor)) problems.push(`Astro gallery anchor ${anchor} is not in the roster`);
checkImports();

if (problems.length > 0) {
  console.error("Pieces out of step between the roster and the kits:");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
const byGroup = new Map<string, number>();
for (const p of roster) byGroup.set(p.group, (byGroup.get(p.group) ?? 0) + 1);
const pending = {
  svelte: roster.filter((p) => p.pending === "svelte").length,
  astro: roster.filter((p) => p.pending === "astro").length,
};
console.log(
  `Every piece is in step: ${roster.length} pieces (${[...byGroup].map(([g, n]) => `${n} ${g}`).join(", ")}), ${kits.svelteStories.size} Svelte stories.`,
);
if (pending.svelte > 0 || pending.astro > 0)
  console.log(
    `Pending: ${pending.svelte} Astro-only (Svelte side skipped), ${pending.astro} Svelte-only (Astro side skipped).`,
  );
console.log(
  `Roster: ${roster.length} pieces: ${roster.filter((p) => p.svelteItem !== NOT_YET && p.astroItem !== NOT_YET).length} shared, ${pending.astro} pending astro, ${pending.svelte} pending svelte, ${roster.filter((p) => p.decision !== undefined).length} decided, ${roster.filter((p) => p.pattern === true).length} patterns, ${roster.filter((p) => p.props !== undefined).length} with props.`,
);
