import type { StorybookConfig } from "@storybook/sveltekit";
import {
  firebaseAnalyticsCode,
  firebaseAnalyticsEnabled,
  resolveFirebaseConfig,
} from "@hmziqrs/brand-core/firebase-analytics";

const firebaseConfig = resolveFirebaseConfig(undefined, process.env);

const config: StorybookConfig = {
  stories: ["../src/lib/**/*.stories.svelte"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-themes", "@storybook/addon-svelte-csf"],
  framework: "@storybook/sveltekit",
  staticDirs: [
    { from: "../../../assets/fonts", to: "fonts" },
    { from: "../../../assets/logos/exports/hmziq/favicon.ico", to: "favicon.ico" },
    { from: "../static", to: "/" },
  ],
  core: {
    disableTelemetry: true,
  },
  managerHead: (head, options) => {
    const enabled = firebaseAnalyticsEnabled(options.configType === "PRODUCTION", process.env.PUBLIC_ANALYTICS);
    return enabled && firebaseConfig
      ? `${head}<script type="module">${firebaseAnalyticsCode(firebaseConfig)}</script>`
      : head;
  },
};

export default config;
