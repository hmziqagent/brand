import type { PaletteToken } from "./palette.ts";
import data from "./tokens.json";

export type TokenMode = "light" | "dark";

export type TokenColor = {
  cssVar: `--${string}`;
  hex: string;
  rgb: string;
  oklch: string;
  alpha: number;
  solid: string;
};

type Camel<S extends string> = S extends `${infer Head}-${infer Tail}` ? `${Head}${Capitalize<Camel<Tail>>}` : S;

export type ColorTokenName = Camel<PaletteToken extends `--${infer Name}` ? Name : never>;

export type ColorTokens = Readonly<Record<ColorTokenName, TokenColor>>;

export type TokenRadius = { css: string; px: number };

export type RadiusName =
  | "base"
  | "button"
  | "control"
  | "controlInner"
  | "chip"
  | "card"
  | "cardInner"
  | "overlay"
  | "overlayInner"
  | "pill";

export type FontWeightName = "light" | "normal" | "medium" | "semibold";

export type FontStackName = "sans" | "heading" | "mono";

export type FontFile = {
  family: string;
  weight: number | "variable";
  style: "normal" | "italic";
  format: "truetype" | "woff2";
  file: string;
  path: string;
  specifier: string;
};

export type BrandTokens = {
  colors: Readonly<Record<TokenMode, ColorTokens>>;
  radii: Readonly<Record<RadiusName, TokenRadius>>;
  fontWeights: Readonly<Record<FontWeightName, number>>;
  fontStacks: Readonly<Record<FontStackName, string>>;
  fonts: readonly FontFile[];
};

const everyName: Readonly<Record<ColorTokenName, unknown>> = data.colors.light;

export const tokens: BrandTokens = data as BrandTokens;

export const colors: Readonly<Record<TokenMode, ColorTokens>> = tokens.colors;

export const light: ColorTokens = colors.light;

export const dark: ColorTokens = colors.dark;

export const radii: Readonly<Record<RadiusName, TokenRadius>> = tokens.radii;

export const fontWeights: Readonly<Record<FontWeightName, number>> = tokens.fontWeights;

export const fontStacks: Readonly<Record<FontStackName, string>> = tokens.fontStacks;

export const fonts: readonly FontFile[] = tokens.fonts;

export const colorTokenNames = Object.keys(everyName) as readonly ColorTokenName[];

const varsOf = (mode: TokenMode): Readonly<Record<string, string>> =>
  Object.fromEntries(colorTokenNames.map((name) => [colors[mode][name].cssVar, colors[mode][name].oklch]));

export const cssVars: Readonly<Record<TokenMode, Readonly<Record<string, string>>>> = {
  light: varsOf("light"),
  dark: varsOf("dark"),
};

export const fontFiles = (filter: { family?: string; format?: FontFile["format"] } = {}): readonly FontFile[] =>
  fonts.filter(
    (font) =>
      (filter.family === undefined || font.family === filter.family) &&
      (filter.format === undefined || font.format === filter.format),
  );
