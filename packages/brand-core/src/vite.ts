import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { rosterSiteModule } from "./presets/legacy.ts";
import { REQUIRED_PACKS } from "./i18n/packs.ts";
export { brandLucide, loadLucideIcons, rewriteLucideImports, type LucidePackage } from "./vite-lucide.ts";
import { brandSources, type BrandSourcesOptions } from "./vite-sources.ts";
export { brandSources, type BrandSourcesOptions };

export const TEXTURES_PATH = "_brand/textures/";

export function texturesFolder(path: string = TEXTURES_PATH): string {
  const clean = path.trim().replace(/^\/+/, "").replace(/\/*$/, "/");
  if (clean === "/" || /(^|\/)\.\.?(\/|$)/.test(clean) || /[?#\\]/.test(clean))
    throw new Error(`textures path "${path}" must be a plain folder like "_brand/textures/".`);
  return clean;
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SITE_ID = "virtual:hmziq/site";
const ICONS_ID = "virtual:hmziq/icons-server";
const POSTERS = "@hmziqrs/brand-core/shaders/posters";

const slash = (path: string): string => path.replace(/\\/g, "/");

function coreRoot(): string {
  let dir = fileURLToPath(new URL(".", import.meta.url));
  for (let i = 0; i < 4; i++) {
    const pkg = join(dir, "package.json");
    if (existsSync(pkg) && JSON.parse(readFileSync(pkg, "utf8")).name === "@hmziqrs/brand-core") return dir;
    dir = resolve(dir, "..");
  }
  throw new Error("@hmziqrs/brand-core/vite: could not find the core package folder");
}

const core = coreRoot();

export const texturesDir: string = join(core, "shader-textures");

export const coreVersion: string = JSON.parse(readFileSync(join(core, "package.json"), "utf8")).version ?? "0.0.0";

const TEXTURE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|png)$/;

let textureList: string[] | undefined;

export function textureFiles(): string[] {
  textureList ??= existsSync(texturesDir)
    ? readdirSync(texturesDir)
        .filter((name) => TEXTURE_NAME.test(name))
        .toSorted()
    : [];
  return [...textureList];
}

export function isTextureFile(name: string): boolean {
  return TEXTURE_NAME.test(name) && textureFiles().includes(name);
}

export function texturesFor(list: readonly string[]): { files: string[]; unknown: string[] } {
  const all = textureFiles();
  const files = new Set<string>();
  const unknown: string[] = [];
  for (const entry of list) {
    if (all.includes(entry)) {
      files.add(entry);
      continue;
    }
    const sizes = all.filter((name) => name.startsWith(`${entry}-`) && /^-\d+\.webp$/.test(name.slice(entry.length)));
    if (sizes.length) sizes.forEach((name) => files.add(name));
    else unknown.push(entry);
  }
  return { files: [...files].toSorted(), unknown };
}

export function texturesInText(
  text: string,
  kind: "markup" | "script",
  path: string = TEXTURES_PATH,
): Set<string> | "all" {
  const found = new Set<string>();
  const folder = texturesFolder(path);
  if (!text.includes(folder.slice(0, -1))) return found;
  const files = textureFiles();
  if (kind === "markup") {
    for (const match of text.matchAll(new RegExp(`${escapeRegExp(folder)}([a-z0-9-]+\\.(?:webp|png))`, "g")))
      if (match[1] && files.includes(match[1])) found.add(match[1]);
    return found;
  }
  for (const name of files) if (text.includes(name)) found.add(name);
  return found.size ? found : "all";
}

type Next = (error?: unknown) => void;
interface DevServer {
  config: { base: string; logger: { warn(message: string): void } };
  middlewares: { use(handler: (req: IncomingMessage, res: ServerResponse, next: Next) => void): void };
  watcher?: { on(event: "add" | "change" | "unlink", listener: (path: string) => void): void };
}
interface ResolvedConfig {
  base: string;
  root: string;
  build?: { outDir?: string };
  logger: { warn(message: string): void; info(message: string): void };
}
interface PluginEnvironment {
  name: string;
  config?: { consumer?: "client" | "server" };
}
interface HookContext {
  environment?: PluginEnvironment;
  warn(message: string): void;
  error(message: string): never;
  emitFile(file: { type: "asset"; fileName: string; source: Uint8Array | string }): string;
}

export interface BrandVitePlugin {
  name: string;
  enforce?: "pre" | "post";
  config?(): { define?: Record<string, string>; resolve?: { alias?: { find: RegExp; replacement: string }[] } };
  configResolved?(config: ResolvedConfig): void;
  configureServer?(server: DevServer): void;
  buildStart?(this: HookContext): void;
  transform?(this: HookContext, code: string, id: string): null;
  resolveId?(this: HookContext, id: string): string | null;
  load?(this: HookContext, id: string, options?: { ssr?: boolean }): string | null;
  generateBundle?(this: HookContext): void;
  closeBundle?(this: HookContext): void;
}

export interface ResolvedIcons {
  dir: string;
  files: string[];
  light: boolean;
}

export interface BrandSiteOptions {
  site?: string;
  root: string;
  base?: string;
  icons?: ResolvedIcons | false;
}

export const iconsDir: string = join(core, "icons");

export function iconPacks(): Record<string, { files: string[]; light: boolean }> {
  const packs: Record<string, { files: string[]; light: boolean }> = {};
  if (!existsSync(iconsDir)) return packs;
  for (const id of readdirSync(iconsDir)) {
    const dir = join(iconsDir, id);
    if (!statSync(dir).isDirectory()) continue;
    const files = readdirSync(dir)
      .filter((name) => !name.startsWith("."))
      .toSorted();
    packs[id] = { files, light: files.includes("favicon-light.svg") };
  }
  return packs;
}

export function isRosterId(site: string): boolean {
  return !/[/\\.]/.test(site);
}

function siteSource(options: BrandSiteOptions, warn: (message: string) => void): string {
  const define = join(core, "dist/site.js");
  if (!options.site || isRosterId(options.site)) {
    if (!existsSync(define)) throw new Error("@hmziqrs/brand-core/vite: core has no dist/site.js. Run the core build.");
    if (options.site) {
      const source = rosterSiteModule(slash(define), slash(core), options.site);
      if (!source)
        throw new Error(
          `brandSite: "${options.site}" is not a module path. Pass a path to a site module that default-exports defineSite(...).`,
        );
      warn(
        `brandSite: a roster id ("${options.site}") is deprecated. Write a site module with defineSite({ preset, id, url }) and pass its path.`,
      );
      return source;
    }
    warn(
      'brandSite: no `site` given, so the example site config is in use. Pass `site: "./src/site.ts"` (a module that default-exports defineSite(...)).',
    );
    return `import { defineSite } from ${JSON.stringify(slash(define))};\nconst site = defineSite(${JSON.stringify({ id: "example", url: "https://example.com" })});\n`;
  }
  const file = isAbsolute(options.site) ? options.site : resolve(options.root, options.site);
  if (!existsSync(file)) throw new Error(`brandSite: the site module ${file} does not exist.`);
  return [
    `import config from ${JSON.stringify(slash(file))};`,
    `if (!config || typeof config.link !== "function") throw new Error(${JSON.stringify(`${options.site} must default-export defineSite({...}) from @hmziqrs/brand-core/site.`)});`,
    "const site = config;",
    "",
  ].join("\n");
}

function iconsExpression(options: BrandSiteOptions): string {
  if (options.icons !== undefined) return JSON.stringify(options.icons ? { light: options.icons.light } : false);
  const packs = Object.fromEntries(Object.entries(iconPacks()).map(([id, pack]) => [id, pack.light]));
  return `((p) => site.icons === false ? false : typeof site.icons === "object" ? { light: false } : site.entry && Object.hasOwn(p, site.id) ? { light: p[site.id] } : false)(${JSON.stringify(packs)})`;
}

function iconsServerSource(options: BrandSiteOptions): string {
  if (options.icons !== undefined) {
    const icons = options.icons || { dir: null, files: [] };
    return `export const dir = ${JSON.stringify(icons.dir && slash(icons.dir))};\nexport const files = ${JSON.stringify(icons.files)};\n`;
  }
  const packs = iconPacks();
  return [
    'import { existsSync, readdirSync } from "node:fs";',
    'import { resolve } from "node:path";',
    `import { site } from ${JSON.stringify(SITE_ID)};`,
    `const packs = ${JSON.stringify(Object.fromEntries(Object.entries(packs).map(([id, pack]) => [id, pack.files])))};`,
    `const custom = typeof site.icons === "object" && site.icons ? resolve(${JSON.stringify(slash(options.root))}, site.icons.dir) : null;`,
    `export const dir = site.icons === false ? null : custom ?? (site.entry && Object.hasOwn(packs, site.id) ? ${JSON.stringify(slash(iconsDir))} + "/" + site.id : null);`,
    'export const files = !dir ? [] : custom ? (existsSync(custom) ? readdirSync(custom).filter((f) => !f.startsWith(".")).sort() : []) : packs[site.id];',
    "",
  ].join("\n");
}

export function brandSite(options: BrandSiteOptions): BrandVitePlugin {
  let warned = false;
  let logger: ResolvedConfig["logger"] | undefined;
  const warn = (message: string) => {
    if (warned) return;
    warned = true;
    if (logger) logger.warn(message);
    else console.warn(message);
  };
  return {
    name: "hmziq:brand:site",
    enforce: "pre",
    configResolved(config) {
      logger = config.logger;
    },
    resolveId(id) {
      if (id === SITE_ID || id === ICONS_ID) return `\0${id}`;
      return null;
    },
    load(id, loadOptions) {
      if (id === `\0${SITE_ID}`) {
        return `${siteSource(options, warn)}export { site };\nexport const icons = ${iconsExpression(options)};\nexport const version = ${JSON.stringify(coreVersion)};\n`;
      }
      if (id === `\0${ICONS_ID}`) {
        const client = this.environment
          ? this.environment.config?.consumer === "client" || this.environment.name === "client"
          : loadOptions?.ssr === false;
        if (client)
          this.error(
            `${ICONS_ID} reads the file system and is server only. Import it from an endpoint or a prerendered route, never from a client script.`,
          );
        return iconsServerSource(options);
      }
      return null;
    },
  };
}

export interface BrandI18nOptions {
  project?: string;
  outdir?: string;
  alias?: string;
  strategy?: readonly string[];
  root?: string;
  emitTsDeclarations?: boolean;
  paraglide?: Readonly<Record<string, unknown>>;
  sources?: BrandSourcesOptions | false;
}

export interface InlangSettings {
  baseLocale?: string;
  locales?: string[];
  modules?: string[];
  "plugin.inlang.messageFormat"?: { pathPattern?: string | string[] };
}

const BRAND_PATTERN = /(^|\/)brand-core\/messages\/[a-z]+\/\{locale\}\.json$/;
const OVERRIDE_PATTERN = /(^|\/)messages\/brand\/\{locale\}\.json$/;

export function readInlangSettings(project: string): InlangSettings | undefined {
  const file = join(project, "settings.json");
  if (!existsSync(file)) return undefined;
  return JSON.parse(readFileSync(file, "utf8")) as InlangSettings;
}

function messagePatterns(settings: InlangSettings): string[] {
  const raw = settings["plugin.inlang.messageFormat"]?.pathPattern;
  return (typeof raw === "string" ? [raw] : (raw ?? [])).map((pattern) => pattern.replace(/\\/g, "/"));
}

function orderIssues(patterns: readonly string[], project: string): string[] {
  const issues: string[] = [];
  const brand = patterns.flatMap((pattern, index) => (BRAND_PATTERN.test(pattern) ? [index] : []));
  const lastBrand = Math.max(...brand);
  const firstOther = patterns.findIndex((pattern) => !BRAND_PATTERN.test(pattern));
  if (firstOther >= 0 && firstOther < lastBrand)
    issues.push(
      `${project}: list the brand packs first in "pathPattern", then messages/brand/{locale}.json, then the project's own files. The last file wins per key.`,
    );
  const override = patterns.findIndex((pattern) => OVERRIDE_PATTERN.test(pattern));
  const other = patterns.findIndex((pattern, index) => !BRAND_PATTERN.test(pattern) && index !== override);
  if (override >= 0 && other >= 0 && other < override)
    issues.push(`${project}: messages/brand/{locale}.json must come right after the brand packs in "pathPattern".`);
  return issues;
}

export function inlangSettingsIssues(settings: InlangSettings | undefined, project = "project.inlang"): string[] {
  if (!settings) return [`${project}/settings.json is missing.`];
  const issues: string[] = [];
  const plugin = (settings.modules ?? []).find((entry) => /plugin-message-format/.test(entry));
  const versionMatch = plugin?.match(/@(\d+)\./);
  if (!plugin || (versionMatch && Number(versionMatch[1]) < 4))
    issues.push(`${project}: add @inlang/plugin-message-format (v4 or later) to "modules".`);
  const patterns = messagePatterns(settings);
  if (!patterns.some((pattern) => BRAND_PATTERN.test(pattern))) {
    issues.push(
      `${project}: "pathPattern" lists no @hmziqrs/brand-core/messages/<pack>/{locale}.json file, so brand components have no text.`,
    );
    return issues;
  }
  for (const pack of REQUIRED_PACKS)
    if (!patterns.some((pattern) => pattern.endsWith(`/brand-core/messages/${pack}/{locale}.json`)))
      issues.push(`${project}: "pathPattern" is missing the brand "${pack}" pack.`);
  return [...issues, ...orderIssues(patterns, project)];
}

const escapeAlias = (alias: string): string => alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function brandI18n(options: BrandI18nOptions = {}): Promise<BrandVitePlugin[]> {
  const root = options.root ?? process.cwd();
  const project = options.project ?? "./project.inlang";
  const outdir = options.outdir ?? "./src/lib/paraglide";
  const alias = options.alias ?? "$paraglide";
  if (!alias.startsWith("$") || alias.includes("/"))
    throw new Error(`brandI18n: alias "${alias}" must look like "$paraglide": a "$" name with no slash.`);
  let paraglide: { paraglideVitePlugin(options: Record<string, unknown>): unknown };
  try {
    paraglide = await import("@inlang/paraglide-js");
  } catch {
    throw new Error(
      "brandI18n: install @inlang/paraglide-js (2.23 or later) and @inlang/plugin-message-format (4 or later).",
    );
  }
  const projectDir = resolve(root, project);
  const issues = inlangSettingsIssues(readInlangSettings(projectDir), project);
  const target = slash(resolve(root, outdir));
  const compiler = paraglide.paraglideVitePlugin({
    strategy: ["url", "baseLocale"],
    emitTsDeclarations: options.emitTsDeclarations ?? true,
    ...options.paraglide,
    ...(options.strategy ? { strategy: [...options.strategy] } : {}),
    project: projectDir,
    outdir: target,
    outputStructure: "message-modules",
  }) as BrandVitePlugin | BrandVitePlugin[];
  const plugin: BrandVitePlugin = {
    name: "hmziq:brand:i18n",
    enforce: "pre",
    config() {
      return { resolve: { alias: [{ find: new RegExp(`^${escapeAlias(alias)}/`), replacement: `${target}/` }] } };
    },
    configResolved(config) {
      for (const issue of issues) config.logger.warn(`brandI18n: ${issue}`);
    },
  };
  const sources = options.sources === false ? [] : [brandSources({ root, ...options.sources })];
  return [...(Array.isArray(compiler) ? compiler : [compiler]), plugin, ...sources];
}

export interface BrandTexturesOptions {
  emit?: "all" | readonly string[] | false;
  path?: string;
}

const contentType = (name: string): string => (name.endsWith(".png") ? "image/png" : "image/webp");

export function brandTextures(options: BrandTexturesOptions = {}): BrandVitePlugin {
  const emit = options.emit ?? "all";
  const texturesPath = texturesFolder(options.path);
  const lazy = slash(join(core, "shader-posters-lazy.js"));
  return {
    name: "hmziq:brand:textures",
    enforce: "pre",
    config() {
      return {
        define: { __BRAND_TEXTURES_PATH__: JSON.stringify(texturesPath) },
        resolve: { alias: [{ find: /^@hmziqrs\/brand-core\/shaders\/posters$/, replacement: lazy }] },
      };
    },
    resolveId(id) {
      return id === POSTERS ? lazy : null;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? "").replace(/[?#].*$/, "");
        const at = pathname.lastIndexOf(`/${texturesPath}`);
        if (at === -1) return next();
        const prefix = pathname.slice(0, at + 1);
        if (prefix !== "/" && prefix !== (server.config.base || "/").replace(/\/?$/, "/")) return next();
        let name: string;
        try {
          name = decodeURIComponent(pathname.slice(at + 1 + texturesPath.length));
        } catch {
          name = "";
        }
        if (!isTextureFile(name)) {
          res.statusCode = 404;
          res.end("Not found");
          return;
        }
        res.setHeader("Content-Type", contentType(name));
        res.setHeader("Cache-Control", "no-cache");
        const stream = createReadStream(join(texturesDir, name));
        stream.on("error", () => {
          if (!res.headersSent) {
            res.statusCode = 404;
            res.end("Not found");
          } else {
            res.destroy();
          }
        });
        stream.pipe(res);
      });
    },
    generateBundle() {
      if (emit === false) return;
      const env = this.environment;
      if (env && env.name !== "client" && env.config?.consumer !== "client") return;
      let files = textureFiles();
      if (emit !== "all") {
        const picked = texturesFor(emit);
        if (picked.unknown.length) this.warn(`brandTextures: no texture for ${picked.unknown.join(", ")}`);
        files = picked.files;
      }
      for (const name of files)
        this.emitFile({
          type: "asset",
          fileName: `${texturesPath}${name}`,
          source: readFileSync(join(texturesDir, name)),
        });
    },
  };
}

export interface BrandPagefindOptions {
  siteDir?: string;
  outputPath?: string;
  binary?: string;
}

function pagefindSiteDir(options: BrandPagefindOptions, config: ResolvedConfig | undefined): string {
  const root = config?.root ?? process.cwd();
  if (options.siteDir) return isAbsolute(options.siteDir) ? options.siteDir : resolve(root, options.siteDir);
  if (config?.build?.outDir)
    return isAbsolute(config.build.outDir) ? config.build.outDir : resolve(root, config.build.outDir);
  return resolve(root, "dist");
}

function pagefindOutputPath(options: BrandPagefindOptions, root: string, siteDir: string): string {
  if (options.outputPath)
    return isAbsolute(options.outputPath) ? options.outputPath : resolve(root, options.outputPath);
  return join(siteDir, "pagefind");
}

function pagefindBinary(options: BrandPagefindOptions, root: string): string {
  if (options.binary) return isAbsolute(options.binary) ? options.binary : resolve(root, options.binary);
  const local = join(root, "node_modules/.bin/pagefind");
  return existsSync(local) ? local : "pagefind";
}

export function brandPagefind(options: BrandPagefindOptions = {}): BrandVitePlugin {
  let config: ResolvedConfig | undefined;
  let finished = false;
  let deferred = false;
  const run = (): void => {
    if (finished) return;
    finished = true;
    const root = config?.root ?? process.cwd();
    const warn = (message: string) => {
      if (config) config.logger.warn(message);
      else console.warn(message);
    };
    const siteDir = pagefindSiteDir(options, config);
    if (!existsSync(siteDir)) {
      warn(`brandPagefind: site directory ${siteDir} does not exist, so no search index was built.`);
      return;
    }
    const outputPath = pagefindOutputPath(options, root, siteDir);
    try {
      const result = spawnSync(pagefindBinary(options, root), ["--site", siteDir, "--output-path", outputPath], {
        stdio: "inherit",
      });
      if (result.error) {
        warn(`brandPagefind: pagefind could not run (${result.error.message}), so no search index was built.`);
        return;
      }
      if (result.status !== 0)
        warn(
          `brandPagefind: pagefind exited with ${result.status ?? "an unknown status"}, so the index may be incomplete.`,
        );
    } catch (error) {
      warn(
        `brandPagefind: pagefind could not run (${error instanceof Error ? error.message : String(error)}), so no search index was built.`,
      );
    }
  };
  return {
    name: "hmziq:brand:pagefind",
    enforce: "post",
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      if (finished || deferred) return;
      const siteDir = pagefindSiteDir(options, config);
      if (existsSync(siteDir)) {
        run();
        return;
      }
      deferred = true;
      // why: SvelteKit adapters write the served output after Vite's closeBundle in the same process, so a missing site dir must be retried at exit.
      process.once("beforeExit", run);
    },
  };
}
