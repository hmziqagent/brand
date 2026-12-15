import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { brandI18n } from "@hmziqrs/brand-core/vite";
import type { AstroIntegrationLogger } from "astro";
import type { ResolvedBrandOptions, VitePluginOption } from "./types.ts";

export const DEFAULT_PROJECT = "./project.inlang";
export const DEFAULT_OUTDIR = "./src/paraglide";

export async function i18nPlugins(
  setting: ResolvedBrandOptions["i18n"],
  root: string,
  logger: AstroIntegrationLogger,
): Promise<VitePluginOption[]> {
  if (setting === false) return [];
  const options = setting === "auto" ? {} : setting;
  const project = options.project ?? DEFAULT_PROJECT;
  if (!existsSync(join(resolve(root, project), "settings.json"))) {
    if (setting !== "auto") throw new Error(`@hmziqrs/brand-astro: i18n.project "${project}" has no settings.json.`);
    logger.warn(
      `No ${project}/settings.json, so brand messages are not compiled and kit components that show text cannot load. Add a Paraglide project that lists the @hmziqrs/brand-core/messages packs, or pass i18n: false.`,
    );
    return [];
  }
  const plugins = await brandI18n({
    root,
    project,
    outdir: options.outdir ?? DEFAULT_OUTDIR,
    alias: options.alias,
    strategy: options.strategy,
    sources: false,
  });
  return plugins as VitePluginOption[];
}
