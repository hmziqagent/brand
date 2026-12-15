const RTL_SCRIPTS = new Set(["Arab", "Hebr", "Thaa", "Syrc", "Nkoo", "Adlm", "Rohg", "Mand", "Samr", "Mend", "Yezi"]);

export type TextDirection = "ltr" | "rtl";

export function localeLanguage(locale: string): string {
  try {
    return new Intl.Locale(locale).language;
  } catch {
    return locale.split(/[-_]/)[0]?.toLowerCase() ?? locale;
  }
}

export function textDirection(locale: string): TextDirection {
  try {
    const tag = new Intl.Locale(locale);
    const info =
      (
        tag as Intl.Locale & { getTextInfo?: () => { direction?: string }; textInfo?: { direction?: string } }
      ).getTextInfo?.() ?? (tag as Intl.Locale & { textInfo?: { direction?: string } }).textInfo;
    if (info?.direction === "rtl" || info?.direction === "ltr") return info.direction;
    const script = tag.maximize().script;
    return script && RTL_SCRIPTS.has(script) ? "rtl" : "ltr";
  } catch {
    return "ltr";
  }
}

export function languageName(locale: string, displayLocale: string = locale): string {
  try {
    const names = new Intl.DisplayNames([displayLocale], { type: "language", fallback: "code" });
    return names.of(locale) ?? locale;
  } catch {
    return locale;
  }
}

export function endonym(locale: string): string {
  return languageName(locale, locale);
}

export function matchLocale<T extends string>(wanted: readonly string[], available: readonly T[]): T | undefined {
  const lower = available.map((locale) => locale.toLowerCase());
  for (const candidate of wanted) {
    const exact = lower.indexOf(candidate.toLowerCase());
    if (exact >= 0) return available[exact];
    const language = localeLanguage(candidate);
    const loose = available.findIndex((locale) => localeLanguage(locale) === language);
    if (loose >= 0) return available[loose];
  }
  return undefined;
}
