import { createLocalizedReroute } from "$brand/i18n/reroute.js";
import { localizedPath } from "@hmziqrs/brand-core/i18n/routing";
import { baseLocale, locales } from "#lib/paraglide/runtime.js";

const localizedReroute = createLocalizedReroute({ locales, baseLocale });
const feedPaths = new Set(
  locales.flatMap((locale) => [
    localizedPath("/feed.xml", locale, { locales, baseLocale }),
    localizedPath("/feed.atom", locale, { locales, baseLocale }),
  ]),
);

export const reroute = ({ url }: { url: URL }) => (feedPaths.has(url.pathname) ? undefined : localizedReroute({ url }));
