import adapter from "@sveltejs/adapter-auto";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { brandI18n, brandLucide } from "@hmziqrs/brand-core/vite";
import { defineConfig } from "vite";

export default defineConfig({
  ssr: { noExternal: ["bits-ui", "svelte-sonner", "mode-watcher"] },
  plugins: [
    tailwindcss(),
    brandI18n({ project: "../../i18n/project.inlang", outdir: "../../i18n/paraglide", sources: false }),
    brandLucide({ packages: ["@lucide/svelte"] }),
    sveltekit({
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

      alias: { $brand: fileURLToPath(new URL("./src/lib", import.meta.url)) },
    }),
  ],
});
