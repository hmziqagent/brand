import { stripLocale } from "@hmziqrs/brand-core/i18n/routing";

export type LocalizedRerouteOptions = {
  locales: readonly string[];
  baseLocale?: string;
  paths?: readonly string[];
};

export function createLocalizedReroute({ locales, baseLocale, paths }: LocalizedRerouteOptions) {
  return ({ url }: { url: URL }): string | undefined => {
    const route = stripLocale(url.pathname, locales, baseLocale);
    if (route === url.pathname) return undefined;
    if (paths && !paths.some((path) => route === path || route.startsWith(path.endsWith("/") ? path : `${path}/`)))
      return undefined;
    return route;
  };
}
