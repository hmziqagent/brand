import type { Preview } from "@storybook/sveltekit";
import { withThemeByClassName } from "@storybook/addon-themes";
import { addons } from "storybook/preview-api";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { brandDark } from "./brand-theme";
import "../src/app.css";
import { defineSite } from "@hmziqrs/brand-core/site";
import { hmziq } from "@hmziqrs/brand-core/presets/hmziq";
import { setBrandSite } from "../src/lib/site";
import { getTextDirection, locales, overwriteGetLocale, type Locale } from "../../../i18n/paraglide/runtime.js";

setBrandSite(defineSite({ preset: hmziq, id: "hmziq", url: "https://hmziq.rs" }));

const applyTheme = (theme?: string) => document.documentElement.classList.toggle("dark", theme !== "light");

let storyLocale: Locale = "en";
overwriteGetLocale(() => storyLocale);
const applyLocale = (locale?: string) => {
  storyLocale = (locales as readonly string[]).includes(locale ?? "") ? (locale as Locale) : "en";
  document.documentElement.lang = storyLocale;
  document.documentElement.dir = getTextDirection(storyLocale);
};
applyLocale("en");
applyTheme("dark");
const channel = addons.getChannel();
for (const event of [SET_GLOBALS, GLOBALS_UPDATED]) {
  channel.on(event, ({ globals }: { globals: { theme?: string; locale?: string } }) => {
    applyTheme(globals.theme);
    applyLocale(globals.locale);
  });
}

const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Locale and text direction",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "en", title: "English (LTR)" },
          { value: "ar", title: "العربية (RTL)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: "en" },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: { disable: true },
    viewport: {
      viewports: {
        phone360: {
          name: "Phone (360)",
          styles: { width: "360px", height: "640px" },
          type: "mobile",
        },
      },
    },
    docs: { theme: brandDark },
    a11y: {
      test: "todo",
      config: {
        rules: [
          { id: "landmark-one-main", enabled: false },
          { id: "page-has-heading-one", enabled: false },
        ],
      },
    },
    options: {
      storySort: {
        order: [
          "System",
          "Sections",
          "Showcase",
          "Custom",
          "design",
          "Brand",
          "Site",
          "Content",
          "App",
          "Micro",
          "Tweakers",
          "Templates",
          "Sites",
          "ui",
        ],
      },
    },
  },
  decorators: [
    (story, context) => {
      applyLocale(context.globals.locale as string | undefined);
      return story();
    },
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "dark",
      parentSelector: "html",
    }),
  ],
};

export default preview;
