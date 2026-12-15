import { createI18nHandle } from "$brand/i18n/handle.js";
import { paraglideMiddleware } from "#lib/paraglide/server.js";

export const handle = createI18nHandle({ paraglide: paraglideMiddleware });
