import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { brandTextures } from "@hmziqrs/brand-core/vite";
import { checkBuiltHtml } from "./check.ts";
import { iconRouteFile, injectIconRoutes, resolveIcons } from "./icons.ts";
import { loadSite } from "./load-site.ts";
import { lucidePlugin } from "./lucide.ts";
import { brandMarkdown } from "./markdown.ts";
import { parseOptions } from "./options.ts";
import { runPagefind } from "./pagefind.ts";
import { requireFile, resolveFrom } from "./paths.ts";
import { brandAliases } from "./import-graph.ts";
import { createSources, missingSources, sourcesPlugin } from "./sources.ts";
import { i18nPlugins } from "./i18n.ts";
import { guardStaleCore } from "./stale-core.ts";
import { copyTextures } from "./textures.ts";
import { siteEnvFallback, siteEnvFile, virtualPlugin } from "./virtual.ts";
import type { BrandHookContexts, BrandOptions, ConfigUpdate, VitePluginOption } from "./types.ts";
import type { AstroConfig, AstroIntegration, AstroIntegrationLogger } from "astro";
import type { Site } from "@hmziqrs/brand-core/site";
import type { SourcesState } from "./sources.ts";
import type { ResolvedIcons } from "@hmziqrs/brand-core/vite";

const NAME = "@hmziqrs/brand-astro";
type BrandLogger = AstroIntegrationLogger;
type InjectRoute = (route: { pattern: string; entrypoint: string | URL; prerender?: boolean }) => void;
const LIBRARIES = ["@hmziqrs/brand-core", "@hmziqrs/brand-astro"];

const sameBase = (base: string | undefined) => `/${(base ?? "/").replace(/^\/+|\/+$/g, "")}`;

function flatPlugins(list: unknown): { name?: string }[] {
  if (!Array.isArray(list)) return list && typeof list === "object" ? [list] : [];
  return list.flatMap(flatPlugins);
}

function baseUpdate(site: Site | null, config: AstroConfig, logger: BrandLogger): ConfigUpdate {
  const update: ConfigUpdate = {};
  if (!site) return update;
  const fromSite = sameBase(site.basePath);
  const fromAstro = sameBase(config.base);
  if (fromAstro === "/" && fromSite !== "/") update.base = site.basePath;
  else if (fromAstro !== "/" && fromSite !== "/" && fromAstro !== fromSite) {
    throw new Error(
      `${NAME}: astro.config base is "${config.base}" but the site config's basePath is "${site.basePath}". Set one of them, or make them match.`,
    );
  } else if (fromAstro !== "/" && fromSite === "/") {
    logger.warn(
      `astro.config base is "${config.base}" but the site config has no basePath, so site.link() leaves the base off. Set basePath: "${config.base}" in the site config instead.`,
    );
  }
  return update;
}

type IconSetup = { icons: ResolvedIcons | false | undefined; roots: string[] };

type IconTarget = { config: AstroConfig; injectRoute: InjectRoute; logger: BrandLogger };

function configureIcons(
  options: ReturnType<typeof parseOptions>,
  site: Site | null,
  root: string,
  { config, injectRoute, logger }: IconTarget,
): IconSetup {
  if (!options.icons) return { icons: false, roots: [] };
  if (!site) return { icons: undefined, roots: [] };
  const icons = resolveIcons({ site, root });
  if (!icons) {
    if (site.icons !== false)
      logger.info(`No icon pack for "${site.id}" (core icons/${site.id}/ or site.icons.dir), so no icon routes.`);
    return { icons: undefined, roots: [] };
  }
  const served = injectIconRoutes({ icons, publicDir: config.publicDir, injectRoute, logger });
  return { icons: { ...icons, files: served }, roots: [iconRouteFile] };
}

function tailwindPlugins(
  options: ReturnType<typeof parseOptions>,
  config: AstroConfig,
  root: string,
  logger: BrandLogger,
): VitePluginOption[] {
  if (
    !options.tailwind ||
    flatPlugins(config.vite?.plugins).some((plugin) => plugin?.name?.startsWith("@tailwindcss/vite"))
  )
    return [];
  const entry = resolveFrom("@tailwindcss/vite", root);
  if (!entry) {
    logger.warn("@tailwindcss/vite is not installed: add it, or set tailwind: false and add Tailwind yourself.");
    return [];
  }
  return [(requireFile(entry) as { default: () => VitePluginOption }).default()];
}

function buildSourceAliases(sources: SourcesState, codegenDir: string, fontsEnabled: boolean) {
  const alias: { find: string; replacement: string }[] = [
    { find: "#brand/styles/sources.css", replacement: sources.file },
  ];
  if (!fontsEnabled) {
    const fonts = join(codegenDir, "fonts.css");
    writeFileSync(fonts, "/* fonts: false in brand(): the site loads its own faces. */\n");
    alias.push({ find: "#brand/styles/fonts.css", replacement: fonts });
  }
  return alias;
}

function reportMissingSources(
  sources: SourcesState | null,
  check: ReturnType<typeof parseOptions>["check"],
  logger: BrandLogger,
) {
  if (!sources) return;
  const missing = missingSources(sources);
  if (!missing.length) return;
  const message = `These kit files loaded but were not in the generated Tailwind sources, so their classes may be missing:\n  ${missing.join("\n  ")}\nImport them by path (#brand/...) from the site. If the site imports the kit through an alias of its own, set it in Vite's resolve.alias or pass brand({ aliases: { "<alias>": "<path to the kit's src>" } }). Or pass css: "all".`;
  if (check === "error") throw new Error(`${NAME}: ${message}`);
  logger.warn(message);
}

function buildViteSetup(args: {
  options: ReturnType<typeof parseOptions>;
  site: Site | null;
  root: string;
  srcDir: string;
  codegenDir: string;
  base: string;
  extraSources: string[];
  extensionPlugins: VitePluginOption[];
  config: AstroConfig;
  command: string;
  injectRoute: BrandHookContexts["brand:setup"]["injectRoute"];
  logger: BrandLogger;
}) {
  const {
    options,
    site,
    root,
    srcDir,
    codegenDir,
    base,
    extraSources,
    extensionPlugins,
    config,
    command,
    injectRoute,
    logger,
  } = args;
  const iconSetup = configureIcons(options, site, root, { config, injectRoute, logger });
  const aliases = brandAliases({ root, vite: config.vite?.resolve?.alias, extra: options.aliases });
  const sources = createSources({
    root,
    srcDir,
    codegenDir,
    css: options.css,
    extra: extraSources,
    roots: iconSetup.roots,
    aliases,
  });
  const alias = buildSourceAliases(sources, codegenDir, options.fonts);
  const plugins: VitePluginOption[] = [
    ...tailwindPlugins(options, config, root, logger),
    brandTextures({ emit: false, path: options.texturesPath }),
    lucidePlugin({ root }),
    sourcesPlugin({ state: sources, srcDir, command }),
    virtualPlugin({ site: options.site, root, base, icons: iconSetup.icons }),
    ...extensionPlugins,
  ];
  return {
    sources,
    vite: {
      plugins,
      resolve: { alias },
      ssr: { noExternal: LIBRARIES },
      environments: { prerender: { resolve: { noExternal: LIBRARIES } } },
    },
  };
}

async function runBuildDone(args: {
  options: ReturnType<typeof parseOptions>;
  site: Site | null;
  sources: SourcesState | null;
  astroConfig: AstroConfig | null;
  onDemand: boolean;
  root: string;
  dir: URL;
  pages: { pathname: string }[];
  logger: BrandLogger;
  runExtensions: <Hook extends keyof BrandHookContexts>(hook: Hook, context: BrandHookContexts[Hook]) => Promise<void>;
}) {
  const { options, site, sources, astroConfig, onDemand, root, dir, pages, logger, runExtensions } = args;
  const { copied, reason } = copyTextures({
    dir,
    mode: options.textures,
    path: options.texturesPath,
    onDemand,
    logger,
  });
  if (copied.length)
    logger.info(
      `Copied ${copied.length} shader ${copied.length === 1 ? "texture" : "textures"}${reason ? ` (${reason})` : ""}.`,
    );
  reportMissingSources(sources, options.check, logger);
  if (options.check) await checkBuiltHtml({ dir, root, level: options.check, logger });
  runPagefind({ options, dir, root, logger });
  await runExtensions("brand:build:done", {
    site,
    config: astroConfig as AstroConfig,
    options,
    dir,
    pages,
    logger,
  });
}

export default function brand(input: BrandOptions = {}): AstroIntegration {
  const options = parseOptions(input);
  let site: Site | null = null;
  let sources: SourcesState | null = null;
  let onDemand = false;
  let root = "";
  let astroConfig: AstroConfig | null = null;

  async function runExtensions<Hook extends keyof BrandHookContexts>(hook: Hook, context: BrandHookContexts[Hook]) {
    for (const extension of options.extensions) {
      const run = extension.hooks[hook];
      if (typeof run === "function") await run(context);
    }
  }

  return {
    name: NAME,
    hooks: {
      "astro:config:setup": async ({
        config,
        command,
        updateConfig,
        addWatchFile,
        injectRoute,
        createCodegenDir,
        logger,
      }) => {
        astroConfig = config;
        root = fileURLToPath(config.root);
        const srcDir = fileURLToPath(config.srcDir);
        const codegen = createCodegenDir();
        const codegenDir = fileURLToPath(codegen);

        guardStaleCore({ command: command === "build" ? "build" : "dev", logger });
        const loaded = await loadSite({
          site: options.site,
          root,
          logger,
          mode: command === "build" ? "production" : "development",
          envDir: config.vite?.envDir,
        });
        site = loaded.site;
        for (const file of loaded.dependencies) addWatchFile(file);

        const update = baseUpdate(site, config, logger);
        const base = update.base ?? config.base;
        const extraSources: string[] = [];
        const extensionPlugins: VitePluginOption[] = [...(await i18nPlugins(options.i18n, root, logger))];
        await runExtensions("brand:setup", {
          site,
          config,
          command,
          options,
          codegenDir: codegen,
          logger,
          addSource: (path) => extraSources.push(path),
          addVitePlugin: (plugin) => extensionPlugins.push(plugin as VitePluginOption),
          injectRoute,
        });

        const built = buildViteSetup({
          options,
          site,
          root,
          srcDir,
          codegenDir,
          base,
          extraSources,
          extensionPlugins,
          config,
          command,
          injectRoute,
          logger,
        });
        sources = built.sources;
        if (options.markdown) update.markdown = brandMarkdown(config, logger);
        update.vite = built.vite;
        updateConfig(update);
      },

      "astro:config:done": ({ injectTypes }) => {
        injectTypes({
          filename: "brand.d.ts",
          content: existsSync(siteEnvFile)
            ? `/// <reference path=${JSON.stringify(siteEnvFile)} />\n`
            : siteEnvFallback,
        });
      },

      "astro:routes:resolved": ({ routes }) => {
        onDemand = routes.some(
          (route) => !route.isPrerendered && route.origin !== "internal" && route.type !== "redirect",
        );
      },

      "astro:build:done": ({ dir, pages, logger }) =>
        runBuildDone({ options, site, sources, astroConfig, onDemand, root, dir, pages, logger, runExtensions }),
    },
  };
}
