import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-bun";
import { sveltekit } from "@sveltejs/kit/vite";
import { mdsvex } from "mdsvex";
import { brandRemarkPlugins, brandRehypePlugins } from "@hmziqrs/brand-core/markdown/processor";
import { braceEscape } from "@hmziqrs/brand-core/markdown/meta";
import { fileURLToPath } from "node:url";
import { brandI18n, brandLucide, brandTextures } from "@hmziqrs/brand-core/vite";
import { defineConfig } from "vite";

const brand = fileURLToPath(new URL("../../packages/brand-svelte/src/lib", import.meta.url));

type HastNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const attributeEntities: Record<string, string> = {
  "{": "&#123;",
  "}": "&#125;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

function escapeAttributeBraces(): (tree: HastNode) => void {
  return (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === "element" && node.properties) {
        for (const [key, value] of Object.entries(node.properties)) {
          if (typeof value === "string" && /[{}<>"]/.test(value))
            node.properties[key] = value.replace(/[{}<>"]/g, (ch) => attributeEntities[ch] ?? ch);
          else if (Array.isArray(value))
            node.properties[key] = value.map((item: unknown): unknown =>
              typeof item === "string" ? item.replace(/[{}<>"]/g, (ch) => attributeEntities[ch] ?? ch) : item,
            );
        }
      }
      for (const child of node.children ?? []) walk(child);
    };
    walk(tree);
  };
}

const markdown = mdsvex({
  extensions: [".md"],
  highlight: false,
  remarkPlugins: [...brandRemarkPlugins()] as unknown as NonNullable<Parameters<typeof mdsvex>[0]>["remarkPlugins"],
  rehypePlugins: [...brandRehypePlugins(), braceEscape, escapeAttributeBraces] as unknown as NonNullable<
    Parameters<typeof mdsvex>[0]
  >["rehypePlugins"],
});

export default defineConfig({
  server: { fs: { allow: [fileURLToPath(new URL("../..", import.meta.url))] } },
  ssr: {
    external: ["@resvg/resvg-js"],
    noExternal: ["bits-ui", "svelte-sonner", "mode-watcher", "@hmziqrs/brand-core"],
  },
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
