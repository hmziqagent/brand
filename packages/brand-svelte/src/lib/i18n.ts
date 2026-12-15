import { getContext, hasContext, setContext } from "svelte";
import { getLocale, getTextDirection } from "$paraglide/runtime.js";
import type { TextDirection } from "@hmziqrs/brand-core/i18n/locale";

const LOCALE = Symbol.for("brand-kit.locale");

export function setBrandLocale(locale: string): void {
  setContext(LOCALE, locale);
}

export function brandLocale(): string {
  return hasContext(LOCALE) ? getContext<string>(LOCALE) : getLocale();
}

export function brandDirection(): TextDirection {
  return getTextDirection(brandLocale());
}
