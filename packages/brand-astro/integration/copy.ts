import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import { brandI18n, brandLucide, brandSite, brandTextures } from "@hmziqrs/brand-core/vite";
import { headingAnchor } from "@hmziqrs/brand-core/markdown/heading-anchor";
import { callout } from "@hmziqrs/brand-core/markdown/callout";
import { codeMeta } from "@hmziqrs/brand-core/markdown/code-meta";
import { table } from "@hmziqrs/brand-core/markdown/table";
import type { AstroIntegration } from "astro";

const core = ["@hmziqrs/brand-core"];

export default function brand(options: {
  site: string;
  markdown?: boolean;
  i18n?: false | { project?: string; outdir?: string };
  [option: string]: unknown;
}): AstroIntegration {
  return {
    name: "hmziq:brand-copy",
    hooks: {
      "astro:config:setup": async ({ config, updateConfig }) => {
        const root = fileURLToPath(config.root);
        const setting = options.i18n === false ? undefined : (options.i18n ?? {});
        const project = join(root, setting?.project ?? "project.inlang");
        const i18n =
          setting && existsSync(join(project, "settings.json"))
            ? await brandI18n({ project, outdir: join(root, setting.outdir ?? "src/paraglide"), sources: false })
            : [];
        updateConfig({
          ...(options.markdown === false
            ? {}
            : {
                markdown: {
                  syntaxHighlight: false,
                  processor: unified({ rehypePlugins: [headingAnchor, callout, codeMeta, table] }),
                },
              }),
          vite: {
            plugins: [
              tailwindcss(),
              brandLucide({ root, packages: ["@lucide/astro"] }),
              brandSite({ site: options.site, root }),
              brandTextures(),
              ...i18n,
            ],
            ssr: { noExternal: core },
            environments: { prerender: { resolve: { noExternal: core } } },
          },
        });
      },
      "astro:config:done": ({ injectTypes }) => {
        const env = createRequire(import.meta.url).resolve("@hmziqrs/brand-core/site-env.d.ts");
        injectTypes({ filename: "brand.d.ts", content: "/// <reference path=" + JSON.stringify(env) + " />\n" });
      },
    },
  };
}
