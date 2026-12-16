import type { StorybookConfig } from "@storybook/sveltekit";
import {
  firebaseAnalyticsCode,
  firebaseAnalyticsEnabled,
  type FirebaseAnalyticsConfig,
} from "@hmziqrs/brand-core/firebase-analytics";

const firebaseConfig: FirebaseAnalyticsConfig = {
  apiKey: "AIzaSyByZub3oOlSm5Xt-i7RHvzHtcxFA-WDBeI",
  authDomain: "hmziq-brand.firebaseapp.com",
  projectId: "hmziq-brand",
  storageBucket: "hmziq-brand.firebasestorage.app",
  messagingSenderId: "839867921307",
  appId: "1:839867921307:web:f895f325fb908b3e8aa73e",
  measurementId: "G-BVFV5G45JS",
};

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
    return enabled ? `${head}<script type="module">${firebaseAnalyticsCode(firebaseConfig)}</script>` : head;
  },
};

export default config;
