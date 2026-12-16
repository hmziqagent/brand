import { defineConfig } from "astro/config";
import brand from "@hmziqrs/brand-astro/integration";

export default defineConfig({
  site: "https://brand.hmziq.rs",
  output: "static",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  integrations: [brand({ site: "./src/site.ts", css: "all", check: "error" })],
});
