import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-bun";
import { sveltekit } from "@sveltejs/kit/vite";
import { mdsvex } from "mdsvex";
import remarkGfm from "remark-gfm";
import { callout } from "@hmziqrs/brand-core/markdown/callout";
import { codeMeta } from "@hmziqrs/brand-core/markdown/code-meta";
import { headingAnchor } from "@hmziqrs/brand-core/markdown/heading-anchor";
import { table } from "@hmziqrs/brand-core/markdown/table";
import { fenceMetaRemark, fenceMetaRehype, fenceBracesRehype } from "./src/lib/markdown-meta.js";
import { fileURLToPath } from "node:url";
import { brandI18n, brandLucide, brandTextures } from "@hmziqrs/brand-core/vite";
import { defineConfig } from "vite";

const brand = fileURLToPath(new URL("../../packages/brand-svelte/src/lib", import.meta.url));

const markdown = mdsvex({
  extensions: [".md"],
  highlight: false,
  remarkPlugins: [remarkGfm, fenceMetaRemark] as unknown as NonNullable<Parameters<typeof mdsvex>[0]>["remarkPlugins"],
  rehypePlugins: [
    fenceMetaRehype,
    headingAnchor,
    callout,
    codeMeta,
    table,
    fenceBracesRehype,
  ] as unknown as NonNullable<Parameters<typeof mdsvex>[0]>["rehypePlugins"],
});

export default defineConfig({
  server: { fs: { allow: [fileURLToPath(new URL("../..", import.meta.url))] } },
  ssr: { noExternal: ["bits-ui", "svelte-sonner", "mode-watcher", "@hmziqrs/brand-core"] },
  plugins: [
    tailwindcss(),
    brandI18n({ sources: false }),
    brandLucide({ packages: ["@lucide/svelte"] }),
    brandTextures(),
    sveltekit({
      alias: {
        $brand: brand,
      },
      extensions: [".svelte", ".md"],
      preprocess: markdown,
      compilerOptions: {
        warningFilter: (w) =>
          !(
            w.code === "a11y_no_noninteractive_tabindex" &&
            [
              "ui/message-scroller/message-scroller-viewport.svelte",
              "components/code-block.svelte",
              "styles/typeset.stories.svelte",
            ].some((path) => (w.filename ?? "").endsWith(path))
          ),
        runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true),
      },

      adapter: adapter(),
    }),
  ],
});
