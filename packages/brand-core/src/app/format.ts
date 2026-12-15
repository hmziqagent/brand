import { numberingSystemFor } from "../i18n/format.ts";

function calendarDays(iso: Date, now: Date): number {
  const asUtc = Date.UTC(iso.getUTCFullYear(), iso.getUTCMonth(), iso.getUTCDate());
  const nowUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((nowUtc - asUtc) / 86_400_000);
}

function calendarMonths(iso: Date, now: Date): number {
  const months = (now.getUTCFullYear() - iso.getUTCFullYear()) * 12 + (now.getUTCMonth() - iso.getUTCMonth());
  return now.getUTCDate() < iso.getUTCDate() ? months - 1 : months;
}

function formatters(locale: string): { auto: Intl.RelativeTimeFormat; always: Intl.RelativeTimeFormat } {
  const numberingSystem = numberingSystemFor(locale);
  const tag = numberingSystem ? new Intl.Locale(locale, { numberingSystem }).toString() : locale;
  return {
    auto: new Intl.RelativeTimeFormat(tag, { numeric: "auto" }),
    always: new Intl.RelativeTimeFormat(tag, { numeric: "always" }),
  };
}

const sentence = (text: string, locale: string): string =>
  /\d/.test(text) ? text : text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

export function relativeDate(iso: string, now: Date = new Date(), locale = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const { auto, always } = formatters(locale);
  const say = (value: number, unit: Intl.RelativeTimeFormatUnit, words = always) =>
    sentence(words.format(value, unit), locale);

  const elapsed = date.getTime() - now.getTime();
  const sign = elapsed > 0 ? 1 : -1;

  if (Math.abs(elapsed) < 60_000) return say(0, "second", auto);
  const minutes = Math.floor(Math.abs(elapsed) / 60_000);
  if (minutes < 60) return say(sign * minutes, "minute");

  const days = calendarDays(date, now);
  if (days === 0) return say(sign * Math.floor(Math.abs(elapsed) / 3_600_000), "hour");
  if (Math.abs(days) === 1) return say(sign, "day", auto);
  if (Math.abs(days) < 30) return say(sign * Math.abs(days), "day");

  const months = Math.abs(calendarMonths(date, now));
  if (months < 12) return say(sign * months, "month");
  return say(sign * Math.floor(months / 12), "year");
}

export { formatDate, isoDate, type DateInput, type FormatDateOptions, type MonthStyle } from "../format.ts";
