export const BRAND_KEY_PREFIX = "brandkit_";

export const BRAND_BASE_LOCALE = "en";

export const BRAND_LOCALES = ["en", "ar"] as const;

export type BrandLocale = (typeof BRAND_LOCALES)[number];

export const BRAND_PACKS = [
  "common",
  "kit",
  "app",
  "auth",
  "comments",
  "notifications",
  "command",
  "questionnaire",
  "donate",
  "live",
  "cv",
  "pricing",
  "pages",
] as const;

export type BrandPack = (typeof BRAND_PACKS)[number];

export const REQUIRED_PACKS: readonly BrandPack[] = ["common", "kit", "pages"];

export const OPTIONAL_PACKS: readonly BrandPack[] = BRAND_PACKS.filter((pack) => !REQUIRED_PACKS.includes(pack));

export const BRAND_MESSAGES_BASE = "./node_modules/@hmziqrs/brand-core/messages";

export const BRAND_OVERRIDES_PATTERN = "./messages/brand/{locale}.json";

export const PROJECT_MESSAGES_PATTERN = "./messages/{locale}.json";

export function isBrandPack(value: string): value is BrandPack {
  return (BRAND_PACKS as readonly string[]).includes(value);
}

export function brandPathPattern(pack: BrandPack, base: string = BRAND_MESSAGES_BASE): string {
  return `${base.replace(/\/+$/, "")}/${pack}/{locale}.json`;
}

export interface BrandPathPatternOptions {
  packs?: readonly BrandPack[];
  base?: string;
  overrides?: string | false;
  project?: string | readonly string[] | false;
}

export function brandPacks(packs: readonly BrandPack[] = []): BrandPack[] {
  const wanted = new Set<BrandPack>([...REQUIRED_PACKS, ...packs]);
  return BRAND_PACKS.filter((pack) => wanted.has(pack));
}

export function brandPathPatterns(options: BrandPathPatternOptions = {}): string[] {
  const patterns = brandPacks(options.packs).map((pack) => brandPathPattern(pack, options.base));
  if (options.overrides !== false) patterns.push(options.overrides ?? BRAND_OVERRIDES_PATTERN);
  const project = options.project ?? PROJECT_MESSAGES_PATTERN;
  if (project !== false) patterns.push(...(typeof project === "string" ? [project] : project));
  return patterns;
}

export function packOfKey(key: string): BrandPack | undefined {
  if (!key.startsWith(BRAND_KEY_PREFIX)) return undefined;
  const pack = key.slice(BRAND_KEY_PREFIX.length).split("_")[0] ?? "";
  return isBrandPack(pack) ? pack : undefined;
}

export function brandPackOfPattern(pattern: string): BrandPack | undefined {
  const match = /@hmziqrs\/brand-core\/messages\/([a-z]+)\/\{locale\}\.json$/.exec(pattern.replace(/\\/g, "/"));
  return match?.[1] && isBrandPack(match[1]) ? match[1] : undefined;
}
