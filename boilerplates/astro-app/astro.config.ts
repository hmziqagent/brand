import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import brand from "@hmziqrs/brand-astro/integration";

export default defineConfig({
  site: "https://example.com",
  adapter: node({ mode: "standalone" }),
  output: "server",
  integrations: [brand({ site: "./src/site.ts", css: "all", check: "error", search: true })],
});
