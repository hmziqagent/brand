import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import type { BrandVitePlugin } from "./vite.ts";

type Lang = "js" | "css";
type Scanner = { code: string; i: number; out: string[]; lang: Lang; last: string };
type Ref = { spec: string };

const CODE = new Set([
  ".astro",
  ".ts",
  ".tsx",
  ".mts",
  ".js",
  ".jsx",
  ".mjs",
  ".svelte",
  ".vue",
  ".md",
  ".mdx",
  ".css",
]);
const KIT = new Set([".astro", ".ts", ".tsx", ".mts", ".js", ".jsx", ".mjs", ".svelte", ".vue"]);
const RESOLVE_EXT = [".ts", ".js", ".astro", ".mjs", ".tsx", ".mts", ".jsx", ".svelte"];
const SKIP_DIRS = new Set(["node_modules", ".astro", ".svelte-kit", "dist", ".git", ".vercel", ".netlify"]);
const REGEX_AFTER = new Set("(,=:[!&|?{};+-*%<>~^");
const MARKUP = new Set([".astro", ".svelte", ".vue", ".html", ".md", ".mdx"]);
const MARKUP_BLOCK = /<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi;
const FRONTMATTER = /^(\s*---)([\s\S]*?)(\n---)/;
const SPECIFIER =
  /(?:import|export)([^'"`;]*?)from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|@import\s+(?:url\()?["']([^"']+)["']|(?<![@\w.])import\s+["']([^"']+)["']/g;
const TYPE_ONLY = /^\s+type(?:\s*[{*]|\s+[\w$])/;

function quotedEnd(code: string, start: number): number {
  const quote = code[start];
  let i = start + 1;
  while (i < code.length && code[i] !== quote && code[i] !== "\n") i += code[i] === "\\" ? 2 : 1;
  return Math.min(i + 1, code.length);
}

function regexEnd(code: string, start: number): number {
  let inClass = false;
  for (let i = start + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === "\n") return -1;
    if (ch === "\\") i++;
    else if (ch === "[") inClass = true;
    else if (ch === "]") inClass = false;
    else if (ch === "/" && !inClass) return i + 1;
  }
  return -1;
}

function skipComment(s: Scanner): boolean {
  if (s.code[s.i] !== "/") return false;
  const next = s.code[s.i + 1];
  if (next === "*") {
    const end = s.code.indexOf("*/", s.i + 2);
    s.i = end < 0 ? s.code.length : end + 2;
    s.out.push(" ");
    return true;
  }
  if (s.lang !== "js" || next !== "/") return false;
  const end = s.code.indexOf("\n", s.i);
  s.i = end < 0 ? s.code.length : end;
  return true;
}

function copyLiteral(s: Scanner): boolean {
  const ch = s.code[s.i] ?? "";
  let end = -1;
  if (ch === '"' || ch === "'") end = quotedEnd(s.code, s.i);
  else if (s.lang === "js" && ch === "/" && (s.last === "" || REGEX_AFTER.has(s.last))) end = regexEnd(s.code, s.i);
  if (end < 0) return false;
  s.out.push(s.code.slice(s.i, end));
  s.i = end;
  s.last = ch;
  return true;
}

function copyTemplate(s: Scanner): boolean {
  if (s.lang !== "js" || s.code[s.i] !== "`") return false;
  s.out.push("`");
  s.i++;
  while (s.i < s.code.length) {
    const ch = s.code[s.i];
    if (ch === "`") {
      s.out.push(ch);
      s.i++;
      break;
    }
    if (ch === "$" && s.code[s.i + 1] === "{") {
      s.out.push("${");
      s.i += 2;
      s.last = "{";
      scan(s, true);
      continue;
    }
    const step = ch === "\\" ? 2 : 1;
    s.out.push(s.code.slice(s.i, s.i + step));
    s.i += step;
  }
  s.last = "`";
  return true;
}

function scan(s: Scanner, untilBrace = false): void {
  let depth = 0;
  while (s.i < s.code.length) {
    if (skipComment(s) || copyLiteral(s) || copyTemplate(s)) continue;
    const ch = s.code[s.i] as string;
    s.out.push(ch);
    s.i++;
    if (!/\s/.test(ch)) s.last = ch;
    if (!untilBrace) continue;
    if (ch === "{") depth++;
    else if (ch === "}" && depth-- === 0) return;
  }
}

function stripCode(code: string, lang: Lang): string {
  const s: Scanner = { code, i: 0, out: [], lang, last: "" };
  scan(s);
  return s.out.join("");
}

function stripMarkup(text: string): string {
  return text.replace(MARKUP_BLOCK, (block: string, open?: string, tag?: string, body?: string, close?: string) => {
    if (!open) return block.replace(/[^\n]/g, "");
    return open + stripCode(body ?? "", tag?.toLowerCase() === "style" ? "css" : "js") + (close ?? "");
  });
}

function stripComments(text: string, ext: string): string {
  if (ext === ".css") return stripCode(text, "css");
  if (!MARKUP.has(ext)) return stripCode(text, "js");
  const frontmatter = ext === ".astro" ? FRONTMATTER.exec(text) : null;
  if (!frontmatter) return stripMarkup(text);
  const [whole, open = "", body = "", close = ""] = frontmatter;
  return open + stripCode(body, "js") + close + stripMarkup(text.slice(whole.length));
}

function importsOf(text: string, ext: string): Ref[] {
  const found: Ref[] = [];
  for (const match of stripComments(text, ext).matchAll(SPECIFIER)) {
    const clause = match[1];
    if (clause !== undefined) {
      if (!TYPE_ONLY.test(clause)) found.push({ spec: match[2] as string });
      continue;
    }
    const spec = match[3] ?? match[4] ?? match[5];
    if (spec) found.push({ spec });
  }
  return found;
}

function resolveFile(base: string): string | null {
  const candidates = [
    base,
    ...RESOLVE_EXT.map((ext) => base + ext),
    ...RESOLVE_EXT.map((ext) => join(base, `index${ext}`)),
  ];
  for (const file of candidates) if (existsSync(file) && statSync(file).isFile()) return file;
  if (/\.m?js$/.test(base)) return resolveFile(base.replace(/\.m?js$/, ""));
  return null;
}

function listFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) listFiles(path, out);
    else if (CODE.has(extname(name))) out.push(path);
  }
  return out;
}

function packageDir(name: string, root: string): string | null {
  let dir = root;
  for (;;) {
    const pkg = join(dir, "node_modules", name, "package.json");
    if (existsSync(pkg)) return realpathSync(dirname(pkg));
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function kitFolder(name: string, root: string): string | null {
  const pkg = packageDir(name, root);
  if (pkg === null) return null;
  for (const candidate of [join(pkg, "src", "lib"), join(pkg, "src"), join(pkg, "dist")])
    if (existsSync(candidate)) return realpathSync(candidate);
  return null;
}

export function kitAliases(root: string, extra: Readonly<Record<string, string>>): [string, string][] {
  const pairs: [string, string][] = [];
  for (const name of ["@hmziqrs/brand-svelte", "@hmziqrs/brand-astro"]) {
    const folder = kitFolder(name, root);
    if (folder !== null) pairs.push([name, folder]);
  }
  for (const [prefix, folder] of Object.entries(extra)) {
    const path = resolve(root, folder);
    if (existsSync(path)) pairs.push([prefix, realpathSync(path)]);
  }
  return pairs.toSorted((a, b) => b[0].length - a[0].length);
}

function resolveSpec(spec: string, from: string, aliases: readonly [string, string][]): string | null {
  const clean = spec.replace(/[?#].*$/, "");
  if (clean.startsWith(".") || clean.startsWith("/")) return resolveFile(resolve(dirname(from), clean));
  for (const [prefix, folder] of aliases) {
    if (clean === prefix || clean.startsWith(`${prefix}/`))
      return resolveFile(join(folder, clean.slice(prefix.length)));
  }
  return null;
}

const inside = (file: string, folder: string) => file === folder || file.startsWith(folder + sep);
const sourcePath = (path: string) => {
  const posix = path.split(sep).join("/");
  return posix.startsWith(".") ? posix : `./${posix}`;
};

const GLOB_CALL = /import\.meta\.glob\(([\s\S]*?)\)/g;
const GLOB_LITERAL = /["'`]([^"'`]+)["'`]/g;

function patternFolder(pattern: string, file: string, root: string, aliases: readonly [string, string][]): string[] {
  if (pattern.startsWith("!")) return [];
  const cut = pattern.search(/[*{[]/);
  const prefix = cut < 0 ? pattern : pattern.slice(0, cut);
  const folder = prefix.endsWith("/") ? prefix : dirname(prefix);
  if (folder.startsWith("/")) return [join(root, folder)];
  if (folder.startsWith(".")) return [resolve(dirname(file), folder)];
  const alias = aliases.find(([name]) => folder === name || folder.startsWith(`${name}/`));
  return alias ? [join(alias[1], folder.slice(alias[0].length))] : [];
}

function globFolders(text: string, file: string, root: string, aliases: readonly [string, string][]): string[] {
  return [...text.matchAll(GLOB_CALL)].flatMap((call) =>
    [...(call[1] ?? "").matchAll(GLOB_LITERAL)].flatMap((literal) =>
      patternFolder(literal[1] ?? "", file, root, aliases),
    ),
  );
}

export function kitGraph(root: string, srcDir: string, aliases: readonly [string, string][]): Set<string> {
  const folders = aliases.map(([, folder]) => folder);
  const isKit = (file: string | null): file is string =>
    file !== null && folders.some((folder) => inside(file, folder));
  const seen = new Set<string>();
  const queue: string[] = [];
  const visit = (file: string | null) => {
    if (!isKit(file) || seen.has(file)) return;
    seen.add(file);
    queue.push(file);
  };
  const scanFile = (file: string) => {
    const text = readFileSync(file, "utf8");
    for (const ref of importsOf(text, extname(file))) visit(resolveSpec(ref.spec, file, aliases));
    for (const folder of globFolders(text, file, root, aliases)) for (const entry of listFiles(folder)) visit(entry);
  };
  for (const file of listFiles(srcDir)) scanFile(file);
  while (queue.length) {
    const file = queue.pop() as string;
    if (KIT.has(extname(file))) scanFile(file);
  }
  return seen;
}

export interface BrandSourcesOptions {
  path?: string;
  root?: string;
  srcDir?: string;
  aliases?: Readonly<Record<string, string>>;
}

export function brandSources(options: BrandSourcesOptions = {}): BrandVitePlugin {
  const root = resolve(options.root ?? process.cwd());
  const srcDir = resolve(root, options.srcDir ?? "./src");
  const out = resolve(root, options.path ?? "./src/brand-sources.css");
  const aliases = kitAliases(root, options.aliases ?? {});
  const folders = aliases.map(([, folder]) => folder);
  const covered = new Set<string>();
  const warned = new Set<string>();
  let logger: { warn(message: string): void } = { warn: () => undefined };
  const warn = (message: string) => logger.warn(message);
  const write = () => {
    const files = [...kitGraph(root, srcDir, aliases)].toSorted();
    covered.clear();
    for (const file of files) covered.add(file);
    const dir = dirname(out);
    const text = files.map((file) => `@source "${sourcePath(relative(dir, file))}";\n`).join("");
    if (existsSync(out) && readFileSync(out, "utf8") === text) return;
    mkdirSync(dir, { recursive: true });
    writeFileSync(out, text);
  };
  const importsSheet = () =>
    listFiles(srcDir).some((file) => file.endsWith(".css") && readFileSync(file, "utf8").includes(basename(out)));
  return {
    name: "hmziq:brand:sources",
    enforce: "pre",
    configResolved(config) {
      logger = config.logger;
    },
    buildStart() {
      write();
      if (!importsSheet())
        warn(
          `brandSources: no stylesheet under ${relative(root, srcDir) || "."} imports ${basename(out)}; add @import "./${basename(out)}" to your Tailwind entry.`,
        );
    },
    configureServer(server) {
      write();
      const rescan = (path: string) => {
        if (!CODE.has(extname(path)) || !inside(resolve(path), srcDir)) return;
        write();
      };
      server.watcher?.on("add", rescan);
      server.watcher?.on("change", rescan);
      server.watcher?.on("unlink", rescan);
    },
    transform(_code, id) {
      const file = id.replace(/[?#].*$/, "");
      if (covered.has(file) || warned.has(file) || !folders.some((folder) => inside(file, folder))) return null;
      if (!KIT.has(extname(file))) return null;
      warned.add(file);
      warn(
        `brandSources: ${relative(root, file)} is used by the app but ${basename(out)} does not source it; restart the dev server or rebuild.`,
      );
      return null;
    },
  };
}
