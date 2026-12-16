import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { root } from "./repo-root";

export type Scope = "component" | "demo";
export type Use = {
  file: string;
  line: number;
  scope: Scope;
  classes: string;
  source: string;
  preview?: { label: string; href: string };
};
export type TokenKind = "size" | "weight" | "tracking" | "leading" | "family" | "radius" | "shadow" | "spacing";
export type Status = "scale" | "allowed" | "off";
export type Allowance = "geometry" | "stock" | "reset" | "hairline" | "variable";
export type TokenRow = {
  kind: TokenKind;
  token: string;
  value: string;
  status: Status;
  allowances: Allowance[];
  offCount: number;
  count: number;
  componentCount: number;
  demoCount: number;
  uses: Use[];
};
export type Combo = {
  key: string;
  size?: string;
  weight?: string;
  leading?: string;
  tracking?: string;
  count: number;
  componentCount: number;
  demoCount: number;
  uses: Use[];
};
export type TypeUsage = {
  generatedFrom: string[];
  rows: TokenRow[];
  combos: Combo[];
  totals: { files: number; elements: number; off: number };
};

type Piece = {
  name: string;
  group: string;
  svelte: string;
  astro: string;
  svelteFile: string;
  astroItem: string;
  astroFile?: string;
};
type Root = { dir: string; scope: Scope };
type Element = {
  line: number;
  lastLine: number;
  classes: string;
  tokens: Map<TokenKind, [token: string, utility: string][]>;
};
type Preview = Use["preview"];

const env = (import.meta as { env?: { DEV?: boolean } }).env;
const dev = env?.DEV ?? true;
const storybook = dev ? "http://localhost:6007" : "/storybook";
const siteBase = dev ? "http://localhost:4323" : "";
const svelteApp = "http://localhost:5173";
const astroApp = "http://localhost:4322";

const roots: Root[] = [
  { dir: "packages/brand-svelte/src/lib", scope: "component" },
  { dir: "packages/brand-astro/src", scope: "component" },
  { dir: "packages/brand-core/src", scope: "component" },
  { dir: "boilerplates/svelte-app/src", scope: "demo" },
  { dir: "boilerplates/astro-app/src", scope: "demo" },
  { dir: "apps/site/src", scope: "demo" },
];
const excluded = ["apps/site/src/lib/type-usage.ts", "apps/site/src/pages/tokens/", "apps/site/src/components/tokens/"];
const stockUi = ["packages/brand-astro/src/starwind/", "packages/brand-svelte/src/lib/ui/"];
const extensions = [".svelte", ".astro", ".ts", ".css"];
const kinds: TokenKind[] = ["size", "weight", "leading", "tracking", "family", "radius", "shadow", "spacing"];
const spacingSteps = ["0", "1", "2", "3", "4", "6", "8", "12", "16", "24", "32"];

export const brandScale: Record<TokenKind, string[]> = {
  size: [
    "xs",
    "sm",
    "code",
    "base",
    "body",
    "lg",
    "lede",
    "xl",
    "section",
    "headline",
    "title",
    "figure",
    "display",
  ].map((s) => "text-" + s),
  weight: ["normal", "medium", "semibold"].map((s) => "font-" + s),
  leading: ["leading-none"],
  tracking: [],
  family: ["sans", "heading", "mono"].map((s) => "font-" + s),
  radius: ["button", "control", "control-inner", "chip", "card", "card-inner", "overlay", "overlay-inner", "pill"].map(
    (s) => "rounded-" + s,
  ),
  shadow: ["none", "raised", "overlay"].map((s) => "shadow-" + s),
  spacing: spacingSteps,
};

const px = (rem: number) => Number((rem * 16).toFixed(2));
const tailwindSizes: Record<string, [number, string]> = {
  xs: [0.75, "1rem"],
  sm: [0.875, "1.25rem"],
  base: [1, "1.5rem"],
  lg: [1.125, "1.75rem"],
  xl: [1.25, "1.75rem"],
  "2xl": [1.5, "2rem"],
  "3xl": [1.875, "2.25rem"],
  "4xl": [2.25, "2.5rem"],
  "5xl": [3, "1"],
  "6xl": [3.75, "1"],
  "7xl": [4.5, "1"],
  "8xl": [6, "1"],
  "9xl": [8, "1"],
};
const tailwindWeights: Record<string, number> = {
  thin: 100,
  extralight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};
const tailwindTracking: Record<string, string> = {
  tighter: "-0.05em",
  tight: "-0.025em",
  normal: "0em",
  wide: "0.025em",
  wider: "0.05em",
  widest: "0.1em",
};
const tailwindLeading: Record<string, string> = {
  none: "1",
  tight: "1.25",
  snug: "1.375",
  normal: "1.5",
  relaxed: "1.625",
  loose: "2",
};
const tailwindFamilies: Record<string, string> = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  serif: "ui-serif, Georgia, Cambria, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

type Theme = {
  sizes: Map<string, { size: string; lineHeight?: string; tracking?: string }>;
  weights: Map<string, { dark?: string; light?: string }>;
  tracking: Map<string, string>;
  fonts: Map<string, string>;
  radii: Map<string, string>;
  shadows: Map<string, string>;
  spacing: string;
};

function readSimpleTokens(css: string, theme: Theme) {
  for (const [, name, value] of css.matchAll(/--radius-([a-z0-9]+):\s*([^;]+);/g)) theme.radii.set(name, value.trim());
  for (const [, name, value] of css.matchAll(/--shadow-([a-z0-9]+):\s*([^;]+);/g))
    theme.shadows.set(name, value.trim());
  theme.spacing = css.match(/--spacing:\s*([^;]+);/)?.[1].trim() ?? theme.spacing;
  for (const [, name, value] of css.matchAll(/--tracking-([a-z0-9-]+):\s*([^;]+);/g))
    theme.tracking.set(name, value.trim());
  for (const [, name, value] of css.matchAll(/--font-(sans|serif|mono|heading|[a-z]+):\s*([^;]+);/g))
    if (!name.startsWith("weight")) theme.fonts.set(name, value.trim());
}

function readSizes(css: string, theme: Theme) {
  for (const [, name, prop, value] of css.matchAll(
    /--text-([a-z0-9]+)(--line-height|--letter-spacing)?:\s*([^;]+);/g,
  )) {
    if (name === "color") continue;
    const entry = theme.sizes.get(name) ?? { size: "" };
    if (prop === "--line-height") entry.lineHeight = value.trim();
    else if (prop === "--letter-spacing") entry.tracking = value.trim();
    else entry.size = value.trim();
    theme.sizes.set(name, entry);
  }
}

function readWeights(css: string, theme: Theme) {
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*--font-weight-[^{}]*)\}/g)) {
    const mode = /\.dark\b/.test(selector) ? "dark" : "light";
    for (const [, name, value] of body.matchAll(/--font-weight-([a-z]+):\s*([^;]+);/g)) {
      const entry = theme.weights.get(name) ?? {};
      entry[mode] = value.trim();
      theme.weights.set(name, entry);
    }
  }
}

function readTheme(): Theme {
  const css = ["palette.css", "system.css"]
    .map((file) => readFileSync(join(root, "packages/brand-core", file), "utf8"))
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  const theme: Theme = {
    sizes: new Map(),
    weights: new Map(),
    tracking: new Map(),
    fonts: new Map(),
    radii: new Map(),
    shadows: new Map(),
    spacing: "0.25rem",
  };
  readSimpleTokens(css, theme);
  readSizes(css, theme);
  readWeights(css, theme);
  return theme;
}

function lengthPx(value: string): number | undefined {
  const match = value.trim().match(/^(-?[\d.]+)(rem|px|em)?$/);
  if (!match) return undefined;
  const n = Number(match[1]);
  return match[2] === "px" ? n : px(n);
}

function sizeValue(raw: string): string {
  const value = raw.replace(/_/g, " ").replace(/^length:/, "");
  const clamp = value.match(/^clamp\(([^,]+),([^,]+),([^)]+)\)$/);
  if (clamp) {
    const min = lengthPx(clamp[1]);
    const max = lengthPx(clamp[3]);
    return min !== undefined && max !== undefined ? min + "→" + max + "px " + value : value;
  }
  const single = value.match(/^([\d.]+)(rem|px)$/);
  if (single) {
    const n = Number(single[1]);
    return single[2] === "px" ? n + "px / " + Number((n / 16).toFixed(4)) + "rem" : px(n) + "px / " + n + "rem";
  }
  return value;
}

const rhythm =
  /^-?(?:p|px|py|ps|pe|pt|pr|pb|pl|m|mx|my|ms|me|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-(\d*\.?\d+|px|\[[^\]]+\]|\([^)]+\))$/;
const side = "(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee))?";
const rounded = new RegExp("^rounded" + side + "(?:-(.+))?$");

function classifySize(u: string): [TokenKind, string][] | undefined {
  const named = u.match(/^text-([a-z0-9]+)(?:\/(.+))?$/);
  if (named && (named[1] in tailwindSizes || theme.sizes.has(named[1]))) {
    const out: [TokenKind, string][] = [["size", "text-" + named[1]]];
    if (named[2]) out.push(["leading", "leading-" + named[2]]);
    return out;
  }
  const arbitrary = u.match(/^text-(\[|\()(.+)[\])](?:\/(.+))?$/);
  if (!arbitrary) return undefined;
  const hasSize =
    arbitrary[2].startsWith("length:") ||
    /^(-?[\d.]|clamp\(|calc\(|min\(|max\(|var\(--text-|var\(--font-size)/.test(arbitrary[2]);
  if (!hasSize) return undefined;
  const out: [TokenKind, string][] = [
    ["size", "text-" + arbitrary[1] + arbitrary[2] + (arbitrary[1] === "[" ? "]" : ")")],
  ];
  if (arbitrary[3]) out.push(["leading", "leading-" + arbitrary[3]]);
  return out;
}

function classifyFont(u: string): [TokenKind, string][] | undefined {
  const named = u.match(/^font-([a-z]+)$/);
  if (named && named[1] in tailwindWeights) return [["weight", u]];
  if (named && (named[1] in tailwindFamilies || theme.fonts.has(named[1]))) return [["family", u]];
  if (/^font-\[(\d+|weight:.+)\]$/.test(u)) return [["weight", u]];
  if (/^font-\[.+\]$/.test(u)) return [["family", u]];
  return undefined;
}

function classifyOther(u: string): [TokenKind, string][] {
  if (/^-?tracking-(\[.+\]|[a-z0-9-]+)$/.test(u)) return [["tracking", u]];
  if (/^leading-(\[.+\]|[a-z0-9.]+)$/.test(u)) return [["leading", u]];
  return [];
}

function classify(utility: string): [TokenKind, string][] {
  const u = utility.replace(/^!|!$/g, "");
  const step = u.match(rhythm);
  if (step) return [["spacing", step[1]]];
  const corner = u.match(rounded);
  if (corner) return [["radius", corner[1] ? "rounded-" + corner[1] : "rounded"]];
  if (/^shadow(?:-[\w[(].*)?$/.test(u)) return [["shadow", u]];
  return classifySize(u) ?? classifyFont(u) ?? classifyOther(u);
}

function stripVariants(cls: string): string {
  let depth = 0;
  let last = 0;
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] === "[" || cls[i] === "(") depth++;
    else if (cls[i] === "]" || cls[i] === ")") depth--;
    else if (cls[i] === ":" && depth === 0) last = i + 1;
  }
  return cls.slice(last);
}

const bareUtilities = new Set(
  "flex grid block inline inline-block inline-flex inline-grid hidden truncate italic underline uppercase lowercase capitalize relative absolute fixed sticky static contents table group peer container prose shrink grow border rounded shadow outline ring transition antialiased isolate invisible visible ordinal transform filter blur resize grayscale invert sepia".split(
    " ",
  ),
);
const utilityShape = (token: string) =>
  bareUtilities.has(token) ||
  (/^[!-]?[a-z0-9@*[&(]/.test(token) && /[-:[]/.test(token) && !/[A-Z=]/.test(token.replace(/\[[^\]]*\]/g, "")));

function parseElement(text: string): Element | undefined {
  const classes = text.trim().split(/\s+/).filter(Boolean);
  if (!classes.length || (classes.length === 1 && !/[-[]/.test(classes[0]))) return undefined;
  const tokens = new Map<TokenKind, [string, string][]>();
  const typographic: string[] = [];
  for (const cls of classes) {
    const found = classify(stripVariants(cls));
    if (!found.length) continue;
    typographic.push(cls);
    const utility = stripVariants(cls).replace(/^!|!$/g, "");
    for (const [kind, token] of found) {
      const list = tokens.get(kind) ?? [];
      const variant = cls !== stripVariants(cls);
      if (list.some(([seen]) => seen === token)) continue;
      if (variant) list.push([token, utility]);
      else list.unshift([token, utility]);
      tokens.set(kind, list);
    }
  }
  if (!typographic.length) return undefined;
  if (classes.filter(utilityShape).length / classes.length < 0.75) return undefined;
  return { line: 0, lastLine: 0, classes: typographic.join(" "), tokens };
}

function blank(text: string, pattern: RegExp): string {
  return text.replace(pattern, (match) => match.replace(/[^\n]/g, " "));
}

function stripComments(text: string): string {
  let out = blank(text, /<!--[\s\S]*?-->/g);
  out = blank(out, /\/\*[\s\S]*?\*\//g);
  return out.replace(
    /(^|[^:\w"'\x60\\])(\/\/[^\n]*)/gm,
    (_, lead: string, comment: string) => lead + " ".repeat(comment.length),
  );
}

function lineAt(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

let recipes: Record<string, string> | undefined;
function recipeClasses(): Record<string, string> {
  if (recipes) return recipes;
  const source = readFileSync(join(root, "packages/brand-core/src/recipes.ts"), "utf8");
  const body = source.match(/export const type = \{([\s\S]*?)\}/)?.[1] ?? "";
  recipes = Object.fromEntries([...body.matchAll(/(\w+):\s*"([^"]*)"/g)].map((m) => [m[1], m[2]]));
  return recipes;
}

type Push = (start: number, classes: string) => void;

function scanCssApply(text: string, push: Push) {
  for (const m of text.matchAll(/@apply\s+([^;}]+)/g)) push(m.index ?? 0, m[1]);
}

function isBoundary(ch: string | undefined, prev: string): boolean {
  if (ch === undefined) return true;
  if (ch === '"' || ch === "'" || ch === "\x60") return true;
  if (ch === "{" || ch === "}" || ch === "<" || ch === ";" || ch === "$" || ch === "=" || ch === ",") return true;
  return ch === ">" && prev !== "&";
}

function bracketDepth(ch: string | undefined, prev: string, depth: number): number {
  if (ch === "[" && depth === 0 && /[\w\-:!&@*]/.test(prev)) return 1;
  if (depth > 0 && ch === "[") return depth + 1;
  if (depth > 0 && ch === "]") return depth - 1;
  if (depth > 0 && ch === "\n") return 0;
  return depth;
}

function scanMarkup(text: string, push: Push) {
  let start = 0;
  let opener = "";
  let depth = 0;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    depth = bracketDepth(ch, text[i - 1] ?? "", depth);
    if (depth > 0) continue;
    if (!isBoundary(ch, text[i - 1] ?? "")) continue;
    const textNode = opener === ">" && ch === "<";
    if (!textNode && i - start > 1 && i - start < 1200)
      push(start + (text.slice(start, i).search(/\S/) || 0), text.slice(start, i));
    start = i + 1;
    opener = ch ?? "";
  }
}

function scanDirectives(text: string, push: Push) {
  for (const m of text.matchAll(/\bclass:([\w\-[\]/.:]+)=/g)) push(m.index ?? 0, m[1]);
  if (!/recipes/.test(text)) return;
  const names = ["type", ...[...text.matchAll(/\btype as (\w+)/g)].map((m) => m[1])];
  const pattern = new RegExp("\\b(?:" + names.join("|") + ")\\.(\\w+)\\b", "g");
  const roles = recipeClasses();
  for (const m of text.matchAll(pattern)) {
    const cls = m[1] ? roles[m[1]] : undefined;
    if (cls) push(m.index ?? 0, cls);
  }
}

function extract(file: string, raw: string): Element[] {
  const text = stripComments(raw);
  const elements: Element[] = [];
  const push: Push = (start, classes) => {
    const element = parseElement(classes);
    if (element)
      elements.push({ ...element, line: lineAt(text, start), lastLine: lineAt(text, start + classes.length) });
  };
  if (file.endsWith(".css")) {
    scanCssApply(text, push);
    return elements;
  }
  scanMarkup(text, push);
  scanDirectives(text, push);
  return elements;
}

function walk(dir: string, files: string[]) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (extensions.some((ext) => name.endsWith(ext)) && !/\.(test|spec)\./.test(name)) files.push(path);
  }
}

function sanitize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[ ’–—―′¿'\x60~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function storyPreview(path: string): Preview {
  const source = readFileSync(path, "utf8");
  const title = source.match(/\btitle:\s*(['"\x60])(.+?)\1/)?.[2];
  const story = source.match(/<Story\b[^>]*?\bname=(['"])(.+?)\1/)?.[2];
  if (!title || !story) return undefined;
  return {
    label: "Storybook · " + title.split("/").pop(),
    href: storybook + "/?path=/story/" + sanitize(title) + "--" + sanitize(story),
  };
}

let previewData: { pieces: Piece[]; gallery: Map<string, string> } | undefined;
function previewSources() {
  if (previewData) return previewData;
  const pieces: Piece[] = JSON.parse(readFileSync(join(root, "packages/brand-roster/pieces.json"), "utf8")).pieces;
  const gallery = new Map<string, string>();
  const kitDir = join(root, "boilerplates/astro-app/src/pages/kit");
  for (const name of readdirSync(kitDir)) {
    if (!name.endsWith(".astro")) continue;
    for (const m of readFileSync(join(kitDir, name), "utf8").matchAll(/\bid=\{?['"]piece-([\w-]+)['"]/g))
      gallery.set(m[1], name.replace(/\.astro$/, ""));
  }
  previewData = { pieces, gallery };
  return previewData;
}

const known = (value: string | undefined) => Boolean(value && value !== "not yet");
const pieceStory = (piece: Piece): Preview =>
  known(piece.svelte)
    ? { label: "Storybook · " + piece.name, href: storybook + "/?path=/story/" + piece.svelte }
    : undefined;

function routeOf(path: string): string | undefined {
  const segments = path.split("/").filter((s) => !/^\(.+\)$/.test(s));
  if (segments.some((s) => s.includes("[") || s === "404" || s === "+error")) return undefined;
  return "/" + segments.join("/");
}

function previewSvelte(file: string, pieces: Piece[]): Preview {
  const svelteLib = "packages/brand-svelte/src/lib/";
  if (!file.startsWith(svelteLib)) return undefined;
  if (file.endsWith(".stories.svelte")) return storyPreview(join(root, file));
  const rel = file.slice(svelteLib.length);
  const piece = pieces.find((p) => p.svelteFile === rel && known(p.svelte));
  if (piece) return pieceStory(piece);
  const sibling = join(root, svelteLib, rel.replace(/\.(svelte|ts)$/, ".stories.svelte"));
  try {
    return storyPreview(sibling);
  } catch {
    const owner =
      rel.startsWith("ui/") && pieces.find((p) => known(p.svelte) && dirname(p.svelteFile) === dirname(rel));
    return owner ? pieceStory(owner) : undefined;
  }
}

function previewAstro(file: string, pieces: Piece[], gallery: Map<string, string>): Preview {
  const astroKit = "packages/brand-astro/src/";
  if (!file.startsWith(astroKit)) return undefined;
  const rel = file.slice(astroKit.length);
  const stem = basename(rel).replace(/\.\w+$/, "");
  const starwind = rel.match(/^starwind\/([^/]+)\//)?.[1];
  const piece =
    pieces.find((p) => p.astroFile === rel) ??
    (starwind
      ? pieces.find((p) => p.astroItem === "starwind-" + starwind)
      : pieces.find((p) => known(p.astro) && (p.astroItem === stem || p.astro === stem)));
  if (!piece) return undefined;
  if (dev && known(piece.astro))
    return {
      label: "Astro gallery · " + piece.name,
      href: astroApp + "/kit/" + (gallery.get(piece.astro) ?? piece.group) + "#piece-" + piece.astro,
    };
  return pieceStory(piece);
}

function previewPage(file: string): Preview {
  const sitePages = "apps/site/src/pages/";
  if (file.startsWith(sitePages) && file.endsWith(".astro")) {
    const route = routeOf(file.slice(sitePages.length).replace(/(^|\/)index\.astro$|\.astro$/, ""));
    if (!route) return undefined;
    const path = route === "/" ? "/" : route + "/";
    return { label: "Site · " + path, href: siteBase + path };
  }
  if (!dev) return undefined;
  const astroPages = "boilerplates/astro-app/src/pages/";
  if (file.startsWith(astroPages) && file.endsWith(".astro")) {
    const route = routeOf(file.slice(astroPages.length).replace(/(^|\/)index\.astro$|\.astro$/, ""));
    return route ? { label: "astro-app · " + route, href: astroApp + route } : undefined;
  }
  const svelteRoutes = "boilerplates/svelte-app/src/routes/";
  const routeFile = file.match(/\/\+(page|layout)\.svelte$/);
  if (!file.startsWith(svelteRoutes) || !routeFile) return undefined;
  const route = routeOf(dirname(file.slice(svelteRoutes.length)).replace(/^\.$/, ""));
  return route ? { label: "svelte-app · " + route, href: svelteApp + route } : undefined;
}

function previewFor(file: string): Preview {
  const { pieces, gallery } = previewSources();
  return previewSvelte(file, pieces) ?? previewAstro(file, pieces, gallery) ?? previewPage(file);
}

const remPx = (value: string): string => {
  const length = lengthPx(value);
  return length === undefined ? value : length + "px / " + value;
};

type KindValue = (token: string, arbitrary: boolean) => string;

const sizeTokenValue: KindValue = (token, arbitrary) => {
  const name = token.slice("text-".length);
  if (arbitrary) return sizeValue(name.slice(1, -1));
  const themed = theme.sizes.get(name);
  if (themed) {
    const parts = [sizeValue(themed.size)];
    if (themed.lineHeight) parts.push("leading " + themed.lineHeight);
    if (themed.tracking) parts.push("tracking " + themed.tracking);
    return parts.join(" · ");
  }
  const [rem, lineHeight] = tailwindSizes[name];
  return px(rem) + "px / " + rem + "rem · leading " + lineHeight;
};

const weightTokenValue: KindValue = (token, arbitrary) => {
  const name = token.slice("font-".length);
  if (arbitrary) return name.slice(1, -1).replace(/^weight:/, "");
  const themed = theme.weights.get(name);
  return themed?.dark && themed.light
    ? themed.dark + " dark · " + themed.light + " light"
    : String(tailwindWeights[name]);
};

const trackingTokenValue: KindValue = (token, arbitrary) => {
  const negative = token.startsWith("-");
  const name = token.replace(/^-?tracking-/, "");
  const value = arbitrary ? name.slice(1, -1) : (theme.tracking.get(name) ?? tailwindTracking[name] ?? "unknown");
  return negative ? "-(" + value + ")" : value;
};

const leadingTokenValue: KindValue = (token, arbitrary) => {
  const name = token.slice("leading-".length);
  if (arbitrary) return name.slice(1, -1);
  if (name in tailwindLeading) return tailwindLeading[name];
  const n = Number(name);
  return Number.isFinite(n) ? px(n * 0.25) + "px / " + n * 0.25 + "rem" : "unknown";
};

const radiusTokenValue: KindValue = (token, arbitrary) => {
  const name = token.replace(/^rounded-?/, "");
  if (arbitrary) return name.slice(1, -1).replace(/_/g, " ");
  if (name === "none") return "0";
  if (name === "full") return "9999px";
  const value = theme.radii.get(name || "sm");
  if (!value) return "unknown";
  const role = value.match(/^var\(--radius-([a-z]+)\)$/)?.[1];
  return role
    ? "alias of rounded-" + role + " · " + (theme.radii.get(role) ?? "")
    : value.includes("infinity")
      ? "fully round"
      : remPx(value);
};

const shadowTokenValue: KindValue = (token, arbitrary) => {
  const name = token.replace(/^shadow-?/, "");
  if (arbitrary) return name.slice(1, -1).replace(/_/g, " ");
  if (name === "none") return "none";
  const value = theme.shadows.get(name) ?? (name ? undefined : "var(--shadow-raised)");
  const role = value?.match(/^var\(--shadow-([a-z]+)\)$/)?.[1];
  return role ? "alias of shadow-" + role : (value ?? "not a theme shadow");
};

const spacingTokenValue: KindValue = (token, arbitrary) => {
  if (arbitrary) return token.slice(1, -1).replace(/_/g, " ");
  if (token === "px") return "1px";
  const unit = Number(theme.spacing.replace(/rem$/, ""));
  const rem = Number((Number(token) * unit).toFixed(4));
  return px(rem) + "px / " + rem + "rem";
};

const familyTokenValue: KindValue = (token, arbitrary) => {
  const name = token.slice("font-".length);
  if (arbitrary) return name.slice(1, -1).replace(/_/g, " ");
  return theme.fonts.get(name) ?? tailwindFamilies[name] ?? "unknown";
};

const kindValues: Record<string, KindValue> = {
  size: sizeTokenValue,
  weight: weightTokenValue,
  tracking: trackingTokenValue,
  leading: leadingTokenValue,
  radius: radiusTokenValue,
  shadow: shadowTokenValue,
  spacing: spacingTokenValue,
  family: familyTokenValue,
};

function tokenValue(kind: TokenKind, token: string): string {
  const arbitrary = /\[.+\]|\(.+\)/.test(token);
  return (kindValues[kind] ?? familyTokenValue)(token, arbitrary);
}

const geometry = (value: string): boolean => /\d(?:em|cqw|cqi|cqh|pt|%)(?![\w])/.test(value.replace(/rem/g, ""));
const stockRadius =
  /^rounded(?:-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)|-\[.*var\(--radius-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)\).*\])?$/;
const stockShadow = /^shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl))?$/;

type Verdict = { status: Status; allowance?: Allowance };
type Allow = (allowance: Allowance) => Verdict;

function sizeVerdict(allow: Allow, off: Verdict, paren: boolean, bracket: string | undefined): Verdict {
  if (paren) return allow("variable");
  if (bracket === undefined) return off;
  if (geometry(bracket)) return allow("geometry");
  return /\d/.test(bracket) ? off : allow("variable");
}

type JudgeInput = {
  token: string;
  utility: string;
  file: string;
  allow: Allow;
  off: Verdict;
  paren: boolean;
  bracket: string | undefined;
};

function radiusVerdict({ token, file, allow, off, paren, bracket }: JudgeInput): Verdict {
  if (token === "rounded-none" || token === "rounded-full") return allow("reset");
  if (paren) return allow("variable");
  if (stockRadius.test(token))
    return stockUi.some((dir) => file.startsWith(dir)) &&
      !file.startsWith(stockUi[1] + "combobox/") &&
      !file.endsWith(".stories.svelte")
      ? allow("stock")
      : off;
  if (
    bracket !== undefined &&
    (/^(?:inherit|[\d.]+%|[\d.]+em)$/.test(bracket) ||
      /var\(--radius-(?:button|control|control-inner|chip|card|card-inner|overlay|overlay-inner|pill)\)/.test(bracket))
  )
    return allow("geometry");
  return off;
}

function shadowVerdict(token: string, file: string, allow: Allow, off: Verdict): Verdict {
  const stock =
    stockUi.some((dir) => file.startsWith(dir)) &&
    !file.startsWith(stockUi[1] + "combobox/") &&
    !file.endsWith(".stories.svelte");
  return stockShadow.test(token) && stock ? allow("stock") : off;
}

function spacingVerdict({ token, utility, allow, off, paren, bracket }: JudgeInput): Verdict {
  if (paren) return allow("variable");
  if (token === "px") return /^-?p/.test(utility) ? off : allow("hairline");
  if (bracket !== undefined) return /^-?\d*\.?\d+(?:px|rem)$/.test(bracket) ? off : allow("geometry");
  return off;
}

function verdict(kind: TokenKind, token: string, utility: string, file: string): Verdict {
  if (brandScale[kind].includes(token)) return { status: "scale" };
  const off: Verdict = { status: "off" };
  const allow: Allow = (allowance) => ({ status: "allowed", allowance });
  const paren = /\(.+\)$/.test(token);
  const bracket = token.match(/\[(.+)\]$/)?.[1];
  const input: JudgeInput = { token, utility, file, allow, off, paren, bracket };
  if (kind === "size") return sizeVerdict(allow, off, paren, bracket);
  if (kind === "radius") return radiusVerdict(input);
  if (kind === "shadow") return shadowVerdict(token, file, allow, off);
  if (kind === "spacing") return spacingVerdict(input);
  return off;
}

let theme = readTheme();
let memo: TypeUsage | undefined;

function seedRows(rows: Map<string, TokenRow>) {
  for (const kind of kinds)
    for (const token of brandScale[kind])
      rows.set(kind + " " + token, {
        kind,
        token,
        value: tokenValue(kind, token),
        status: "scale",
        allowances: [],
        offCount: 0,
        count: 0,
        componentCount: 0,
        demoCount: 0,
        uses: [],
      });
}

type RowTarget = { rows: Map<string, TokenRow>; file: string; use: Use; scope: Scope };

function addTokenUse({ rows, file, use, scope }: RowTarget, kind: TokenKind, token: string, utility: string) {
  const id = kind + " " + token;
  const row = rows.get(id) ?? {
    kind,
    token,
    value: tokenValue(kind, token),
    status: "allowed",
    allowances: [],
    offCount: 0,
    count: 0,
    componentCount: 0,
    demoCount: 0,
    uses: [],
  };
  const judged = verdict(kind, token, utility, file);
  if (judged.status === "off") {
    row.offCount++;
    row.status = "off";
  }
  if (judged.allowance && !row.allowances.includes(judged.allowance)) row.allowances.push(judged.allowance);
  row.count++;
  if (scope === "component") row.componentCount++;
  else row.demoCount++;
  row.uses.push(use);
  rows.set(id, row);
}

function addCombo(combos: Map<string, Combo>, element: Element, use: Use, scope: Scope) {
  const parts = {
    size: element.tokens.get("size")?.[0]?.[0],
    weight: element.tokens.get("weight")?.[0]?.[0],
    leading: element.tokens.get("leading")?.[0]?.[0],
    tracking: element.tokens.get("tracking")?.[0]?.[0],
  };
  const keyParts = [parts.size, parts.weight, parts.leading, parts.tracking].filter((part): part is string =>
    Boolean(part),
  );
  if (keyParts.length < 2) return;
  const key = keyParts.join(" ");
  const combo: Combo = combos.get(key) ?? { key, count: 0, componentCount: 0, demoCount: 0, uses: [] };
  for (const name of ["size", "weight", "leading", "tracking"] as const) if (parts[name]) combo[name] = parts[name];
  combo.count++;
  if (scope === "component") combo.componentCount++;
  else combo.demoCount++;
  combo.uses.push(use);
  combos.set(key, combo);
}

type ScanTarget = { rows: Map<string, TokenRow>; combos: Map<string, Combo>; filesWithUses: Set<string> };

function scanFile(path: string, file: string, scope: Scope, { rows, combos, filesWithUses }: ScanTarget): number {
  const found = extract(file, readFileSync(path, "utf8"));
  if (!found.length) return 0;
  filesWithUses.add(file);
  const preview = previewFor(file);
  let elements = 0;
  for (const element of found) {
    elements++;
    const source = dev
      ? `vscode://file/${path}:${element.line}`
      : `https://github.com/hmziqrs/brand/blob/master/${file}#L${element.line}`;
    const use: Use = { file, line: element.line, scope, classes: element.classes, source };
    if (preview) use.preview = preview;
    for (const [kind, tokens] of element.tokens)
      for (const [token, utility] of tokens) addTokenUse({ rows, file, use, scope }, kind, token, utility);
    addCombo(combos, element, use, scope);
  }
  return elements;
}

export function typeUsage(): TypeUsage {
  if (memo && !dev) return memo;
  theme = readTheme();
  recipes = undefined;
  previewData = undefined;
  const rows = new Map<string, TokenRow>();
  const combos = new Map<string, Combo>();
  const seen = new Set<string>();
  const filesWithUses = new Set<string>();
  let elements = 0;
  seedRows(rows);
  for (const { dir, scope: rootScope } of roots) {
    const files: string[] = [];
    walk(join(root, dir), files);
    for (const path of files.sort()) {
      const file = relative(root, path);
      if (seen.has(file) || excluded.some((x) => file === x || file.startsWith(x))) continue;
      seen.add(file);
      elements += scanFile(path, file, /\.stories\./.test(file) ? "demo" : rootScope, { rows, combos, filesWithUses });
    }
  }
  const sorted = [...rows.values()].sort(
    (a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || b.count - a.count || a.token.localeCompare(b.token),
  );
  memo = {
    generatedFrom: roots.map((r) => r.dir),
    rows: sorted,
    combos: [...combos.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
    totals: { files: filesWithUses.size, elements, off: sorted.filter((row) => row.status === "off").length },
  };
  return memo;
}
