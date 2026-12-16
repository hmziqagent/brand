import { color, readTheme, resolve, type Mode, type Rgb, type Tokens } from "./color.ts";
import { paletteTokens, type PaletteToken } from "./palette.ts";

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function rgbToOklch([r, g, b]: Rgb): [number, number, number] {
  const lr = linear(r);
  const lg = linear(g);
  const lb = linear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const H = C < 1e-5 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return [L, C, H];
}

const fixed = (x: number, places: number) => String(Number(x.toFixed(places)));
const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
const hexOf = (rgb: Rgb) =>
  `#${rgb
    .map((v) => byte(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
const plainOklch = /^oklch\(\s*[\d.]+%?\s+[\d.]+\s+[\d.]+\s*(?:\/\s*[\d.]+%?)?\s*\)$/;

export const camel = (token: string): string =>
  token.replace(/^--/, "").replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

export type BuiltColor = {
  cssVar: PaletteToken;
  hex: string;
  rgb: string;
  oklch: string;
  alpha: number;
  solid: string;
};

function builtColor(tokens: Tokens, token: PaletteToken, backdrop: Rgb): BuiltColor {
  const c = color(tokens, token);
  const alpha = Number(c.alpha.toFixed(3));
  const tail = alpha < 1 ? ` / ${alpha}` : "";
  const declared = resolve(tokens, token);
  const [L, C, H] = rgbToOklch(c.rgb);
  const oklch = plainOklch.test(declared)
    ? declared.replace(/\s+/g, " ")
    : `oklch(${fixed(L, 5)} ${fixed(C, 5)} ${fixed(H, 3)}${tail})`;
  const flat: Rgb = [0, 1, 2].map((i) => (c.rgb[i] ?? 0) * c.alpha + (backdrop[i] ?? 0) * (1 - c.alpha)) as Rgb;
  return {
    cssVar: token,
    hex: hexOf(c.rgb),
    rgb: `rgb(${c.rgb.map(byte).join(" ")}${tail})`,
    oklch,
    alpha,
    solid: hexOf(flat),
  };
}

export type BuiltRadius = { css: string; px: number };

const radiusNames = {
  base: "--radius",
  button: "--radius-button",
  control: "--radius-control",
  controlInner: "--radius-control-inner",
  chip: "--radius-chip",
  card: "--radius-card",
  cardInner: "--radius-card-inner",
  overlay: "--radius-overlay",
  overlayInner: "--radius-overlay-inner",
  pill: "--radius-pill",
} as const;

function declarations(css: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g))
    if (m[1] && m[2] && !out.has(m[1])) out.set(m[1], m[2].replace(/\s+/g, " ").trim());
  return out;
}

function radiusPx(value: string, decls: Map<string, string>, seen = new Set<string>()): number {
  const direct = value.match(/^([\d.]+)(rem|px)$/);
  if (direct?.[1]) return Number(direct[1]) * (direct[2] === "rem" ? 16 : 1);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (ref?.[1]) {
    if (seen.has(ref[1])) throw new Error(`Circular radius ${ref[1]}`);
    const next = decls.get(ref[1]);
    if (next === undefined) throw new Error(`Unknown radius ${ref[1]}`);
    return radiusPx(next, decls, new Set([...seen, ref[1]]));
  }
  const subtract = value.match(/^max\(\s*([\d.]+)(?:px|rem)\s*,\s*calc\((.+?)\s*-\s*([\d.]+)(?:px|rem)\)\s*\)$/);
  if (subtract?.[2]) {
    const floor = Number(subtract[1]) * (value.includes(`${subtract[1]}rem,`) ? 16 : 1);
    const base = radiusPx(subtract[2].trim(), decls, seen);
    const minus = Number(subtract[3]) * (value.includes(`-${subtract[3]}rem`) ? 16 : 1);
    return Math.max(floor, base - minus);
  }
  throw new Error(`Can't read radius ${value}`);
}

function radius(value: string, decls: Map<string, string>): BuiltRadius {
  if (/infinity/.test(value)) return { css: "9999px", px: 9999 };
  return { css: value, px: radiusPx(value, decls) };
}

export type BuiltFont = {
  family: string;
  weight: number | "variable";
  style: "normal" | "italic";
  format: "truetype" | "woff2";
  file: string;
  path: string;
  specifier: string;
};

const families: Record<string, string> = { onest: "Onest", "jetbrains-mono": "JetBrains Mono" };

function font(file: string): BuiltFont | undefined {
  const m = file.match(/^([a-z-]+?)-latin-(\d+|wght)-(normal|italic)\.(ttf|woff2)$/);
  if (!m?.[1] || !m[2] || !m[3] || !m[4]) return undefined;
  const family = families[m[1]];
  if (!family) throw new Error(`No family name for ${file}`);
  return {
    family,
    weight: m[2] === "wght" ? "variable" : Number(m[2]),
    style: m[3] === "italic" ? "italic" : "normal",
    format: m[4] === "woff2" ? "woff2" : "truetype",
    file,
    path: `assets/fonts/${file}`,
    specifier: `@hmziqrs/brand-core/assets/fonts/${file}`,
  };
}

export function buildTokens(css: string, fontFiles: readonly string[]) {
  const theme = readTheme(css);
  const decls = declarations(css);
  const mode = (m: Mode) => {
    const backdrop = color(theme[m], "--background").rgb;
    return Object.fromEntries(paletteTokens.map((token) => [camel(token), builtColor(theme[m], token, backdrop)]));
  };
  const need = (name: string) => {
    const value = decls.get(name);
    if (value === undefined) throw new Error(`system.css has no ${name}`);
    return value;
  };
  const stack = (name: string) => {
    const value = need(name);
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    return ref?.[1] ? need(ref[1]) : value;
  };
  return {
    colors: { light: mode("light"), dark: mode("dark") },
    radii: Object.fromEntries(Object.entries(radiusNames).map(([key, name]) => [key, radius(need(name), decls)])),
    fontWeights: Object.fromEntries(
      (["light", "normal", "medium", "semibold"] as const).map((w) => [w, Number(need(`--font-weight-${w}`))]),
    ),
    fontStacks: { sans: stack("--font-sans"), heading: stack("--font-heading"), mono: stack("--font-mono") },
    fonts: fontFiles.toSorted().flatMap((file) => font(file) ?? []),
  };
}
