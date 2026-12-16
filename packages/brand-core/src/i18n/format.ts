const numberingSystems = new Map<string, string>([["ar", "latn"]]);

export function setNumberingSystem(locale: string, system: string | undefined): void {
  if (system) numberingSystems.set(locale.toLowerCase(), system);
  else numberingSystems.delete(locale.toLowerCase());
}

export function setNumberingSystems(systems: Readonly<Record<string, string | undefined>>): void {
  for (const [locale, system] of Object.entries(systems)) setNumberingSystem(locale, system);
}

export function numberingSystemFor(locale: string): string | undefined {
  const tag = locale.toLowerCase();
  if (numberingSystems.has(tag)) return numberingSystems.get(tag);
  const language = tag.split(/[-_]/)[0] ?? tag;
  return numberingSystems.get(language);
}

function pinned(locale: string): string {
  const system = numberingSystemFor(locale);
  if (!system) return locale;
  try {
    return new Intl.Locale(locale, { numberingSystem: system }).toString();
  } catch {
    return locale;
  }
}

export function formatNumber(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(pinned(locale), options).format(value);
}

export function formatInteger(value: number, locale: string, minimumIntegerDigits?: number): string {
  return formatNumber(value, locale, { maximumFractionDigits: 0, useGrouping: false, minimumIntegerDigits });
}

export function formatPercent(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  return formatNumber(value, locale, { style: "percent", maximumFractionDigits: 0, ...options });
}

export function formatCurrency(
  value: number,
  locale: string,
  currency: string,
  options?: Intl.NumberFormatOptions,
): string {
  return formatNumber(value, locale, { style: "currency", currency, ...options });
}

const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

export function formatBytes(bytes: number, locale: string, options: { maximumFractionDigits?: number } = {}): string {
  const size = Math.max(0, bytes);
  const digits = options.maximumFractionDigits ?? 1;
  const factor = 10 ** digits;
  let value = size;
  let unit = 0;
  while (unit < BYTE_UNITS.length - 1 && Math.round(value * factor) / factor >= 1024) {
    value /= 1024;
    unit += 1;
  }
  const floor = unit === 0 ? 0 : 10 ** -digits;
  return formatNumber(Math.max(value, floor), locale, {
    style: "unit",
    unit: BYTE_UNITS[unit],
    unitDisplay: "short",
    maximumFractionDigits: digits,
  });
}

type DateInput = Date | string | number;

const DAY_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_ONLY = /^(\d{4})-(\d{2})$/;

function utcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function dateOnly(value: DateInput): Date | null | undefined {
  if (typeof value !== "string") return undefined;
  const day = DAY_ONLY.exec(value.trim());
  if (day) {
    const [year, month, date] = [Number(day[1]), Number(day[2]), Number(day[3])];
    const parsed = utcDate(year, month, date);
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === date
      ? parsed
      : null;
  }
  const month = MONTH_ONLY.exec(value.trim());
  if (month) {
    const [year, part] = [Number(month[1]), Number(month[2])];
    const parsed = utcDate(year, part, 1);
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === part - 1 ? parsed : null;
  }
  return undefined;
}

const toDate = (value: DateInput): Date => (value instanceof Date ? value : new Date(value));

function dateArgs(
  value: DateInput,
  options?: Intl.DateTimeFormatOptions,
): { date: Date; options: Intl.DateTimeFormatOptions } {
  const calendar = dateOnly(value);
  const date = calendar === null ? new Date(Number.NaN) : (calendar ?? toDate(value));
  const settings = options ?? { dateStyle: "medium" as const };
  return { date, options: calendar ? { ...settings, timeZone: "UTC" } : settings };
}

export function formatDate(value: DateInput, locale: string, options?: Intl.DateTimeFormatOptions): string {
  const { date, options: settings } = dateArgs(value, options);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(pinned(locale), settings).format(date);
}

export function formatDateParts(
  value: DateInput,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormatPart[] {
  const { date, options: settings } = dateArgs(value, options);
  if (Number.isNaN(date.getTime())) return [];
  return new Intl.DateTimeFormat(pinned(locale), settings).formatToParts(date);
}

const RELATIVE_STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.345],
  ["month", 12],
  ["year", Number.POSITIVE_INFINITY],
];

export function formatRelativeTime(value: DateInput, locale: string, now: DateInput = Date.now()): string {
  const date = toDate(value);
  const base = toDate(now);
  if (Number.isNaN(date.getTime()) || Number.isNaN(base.getTime())) return "";
  let delta = (date.getTime() - base.getTime()) / 1000;
  const format = new Intl.RelativeTimeFormat(pinned(locale), { numeric: "auto" });
  for (const [unit, size] of RELATIVE_STEPS) {
    if (Math.abs(delta) < size) return format.format(Math.round(delta), unit);
    delta /= size;
  }
  return format.format(Math.round(delta), "year");
}

export function formatDuration(
  seconds: number,
  locale: string,
  unit: "second" | "minute" | "hour" = "minute",
  unitDisplay: "long" | "short" | "narrow" = "long",
): string {
  const size = unit === "hour" ? 3600 : unit === "minute" ? 60 : 1;
  return formatNumber(Math.max(0, Math.round(seconds / size)), locale, { style: "unit", unit, unitDisplay });
}

export function formatList(
  items: readonly string[],
  locale: string,
  type: "conjunction" | "disjunction" | "unit" = "conjunction",
): string {
  return new Intl.ListFormat(locale, { type, style: "long" }).format(items);
}

export function compareText(locale: string, options?: Intl.CollatorOptions): (a: string, b: string) => number {
  const collator = new Intl.Collator(locale, { sensitivity: "base", numeric: true, ...options });
  return (a, b) => collator.compare(a, b);
}

export function sortByText<T>(items: readonly T[], locale: string, key: (item: T) => string): T[] {
  const compare = compareText(locale);
  return items.toSorted((a, b) => compare(key(a), key(b)));
}

const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function foldArabic(text: string): string {
  return text
    .replace(ARABIC_MARKS, "")
    .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0624/g, "\u0648")
    .replace(/\u0626/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

export function foldForSearch(text: string, locale?: string): string {
  const lower = locale ? text.toLocaleLowerCase(locale) : text.toLowerCase();
  return foldArabic(lower.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""))
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

export function isolate(text: string): string {
  return `\u2068${text}\u2069`;
}

export function matchesSearch(haystack: string, query: string, locale?: string): boolean {
  const needle = foldForSearch(query, locale);
  return needle === "" || foldForSearch(haystack, locale).includes(needle);
}
