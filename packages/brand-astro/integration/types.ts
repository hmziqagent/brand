import type { AstroConfig, AstroIntegrationLogger, HookParameters, ViteUserConfig } from "astro";
import type { Site } from "@hmziqrs/brand-core/site";

export interface BrandOptions {
  site?: string;
  markdown?: boolean;
  fonts?: boolean;
  tailwind?: boolean;
  css?: "auto" | "all";
  aliases?: Readonly<Record<string, string>>;
  textures?: "auto" | "all" | readonly string[];
  texturesPath?: string;
  icons?: boolean;
  check?: false | "warn" | "error";
  extensions?: readonly BrandExtension[];
  i18n?: false | "auto" | BrandI18nSetting;
  search?: boolean | BrandSearchOptions;
}

export interface BrandSearchOptions {
  siteDir?: string;
  outputPath?: string;
}

export interface BrandI18nSetting {
  project?: string;
  outdir?: string;
  alias?: string;
  strategy?: readonly string[];
}

export interface ResolvedBrandOptions {
  site?: string;
  markdown: boolean;
  fonts: boolean;
  tailwind: boolean;
  css: "auto" | "all";
  aliases: Readonly<Record<string, string>>;
  textures: "auto" | "all" | readonly string[];
  texturesPath: string;
  icons: boolean;
  check: false | "warn" | "error";
  extensions: readonly BrandExtension[];
  i18n: false | "auto" | BrandI18nSetting;
  search: false | BrandSearchOptions;
}

export interface BrandSetupContext {
  site: Site | null;
  config: AstroConfig;
  command: HookParameters<"astro:config:setup">["command"];
  options: ResolvedBrandOptions;
  codegenDir: URL;
  logger: AstroIntegrationLogger;
  addSource(path: string): void;
  addVitePlugin(plugin: unknown): void;
  injectRoute: HookParameters<"astro:config:setup">["injectRoute"];
}

export interface BrandBuildDoneContext {
  site: Site | null;
  config: AstroConfig;
  options: ResolvedBrandOptions;
  dir: URL;
  pages: { pathname: string }[];
  logger: AstroIntegrationLogger;
}

export interface BrandHookContexts {
  "brand:setup": BrandSetupContext;
  "brand:build:done": BrandBuildDoneContext;
}

export interface BrandExtension {
  name: string;
  hooks: { [Hook in keyof BrandHookContexts]?: (context: BrandHookContexts[Hook]) => void | Promise<void> };
}

export type ConfigUpdate = Parameters<HookParameters<"astro:config:setup">["updateConfig"]>[0];

export type VitePluginOption = NonNullable<ViteUserConfig["plugins"]>[number];

export type VitePlugin = Extract<VitePluginOption, { name: string }>;

export interface PackageJson {
  name?: string;
  version?: string;
  exports?: Record<string, ExportTarget>;
  imports?: Record<string, ExportTarget>;
}

export type ExportTarget = string | { default?: string; import?: string; types?: string } | null;
