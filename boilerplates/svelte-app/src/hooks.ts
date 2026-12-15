import { createLocalizedReroute } from "$brand/i18n/reroute.js";
import { baseLocale, locales } from "#lib/paraglide/runtime.js";

export const reroute = createLocalizedReroute({ locales, baseLocale });
