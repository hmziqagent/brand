import { BRAND_BASE_LOCALE } from "@hmziqrs/brand-core/i18n/packs";
import { suggestLocale } from "@hmziqrs/brand-core/i18n/routing";
import { localizedLink } from "./href.ts";

export type LocaleSuggestEvent = "shown" | "accepted" | "declined";

export type LocaleSuggestOptions = {
  path: string;
  locale: string;
  locales: readonly string[];
  baseLocale?: string;
  basePath?: string;
  languages?: () => readonly string[];
  eligible?: () => boolean;
  track?: (event: LocaleSuggestEvent, locale: string) => void;
  navigate?: (href: string) => void;
};

export function createLocaleSuggest(settings: () => LocaleSuggestOptions) {
  let target = $state<string | undefined>(undefined);
  let busy = $state(false);
  return {
    get target() {
      return target;
    },
    get busy() {
      return busy;
    },
    check() {
      const options = settings();
      if (options.eligible && !options.eligible()) return;
      const languages = options.languages?.() ?? (typeof navigator === "undefined" ? [] : navigator.languages);
      target = suggestLocale(languages, options.locale, options.locales);
      if (target) options.track?.("shown", target);
    },
    accept() {
      const next = target;
      if (!next || busy) return;
      const options = settings();
      busy = true;
      options.track?.("accepted", next);
      const href = localizedLink(options.path, next, {
        current: options.locale,
        routing: {
          locales: options.locales,
          baseLocale: options.baseLocale ?? BRAND_BASE_LOCALE,
          basePath: options.basePath,
        },
      }).href;
      (options.navigate ?? ((to: string) => window.location.assign(to)))(href);
    },
    decline() {
      if (target) settings().track?.("declined", target);
      target = undefined;
    },
  };
}
