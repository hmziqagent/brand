import { formatDate as formatIntl } from "./i18n/format.ts";
import type { DateInput } from "./vocabulary.ts";

export type { DateInput };

export type MonthStyle = "short" | "long";

export interface FormatDateOptions {
  month?: MonthStyle;
  locale?: string;
}

const ISO_DAY = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;
const ISO_MONTH = /^(\d{4})-(\d{1,2})(?:-X+)?$/i;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T/;

type Parts = { y: number; m: number; d?: number };

function utcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function validDay(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = utcDate(year, month, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function parts(input: DateInput): Parts | undefined {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return undefined;
    return { y: input.getUTCFullYear(), m: input.getUTCMonth() + 1, d: input.getUTCDate() };
  }
  const s = input.trim();
  const day = ISO_DAY.exec(s);
  if (day) {
    const [y, m, d] = [Number(day[1]), Number(day[2]), Number(day[3])];
    return validDay(y, m, d) ? { y, m, d } : undefined;
  }
  const month = ISO_MONTH.exec(s);
  if (month) {
    const [y, m] = [Number(month[1]), Number(month[2])];
    return m >= 1 && m <= 12 ? { y, m } : undefined;
  }
  if (ISO_TIME.test(s)) return parts(new Date(s));
  return undefined;
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

export function formatDate(input: DateInput, { month = "short", locale = "en" }: FormatDateOptions = {}): string {
  const p = parts(input);
  if (!p) return input instanceof Date ? "" : input;
  const date = utcDate(p.y, p.m, p.d ?? 1);
  return formatIntl(
    date,
    locale,
    p.d === undefined
      ? { year: "numeric", month, timeZone: "UTC" }
      : { year: "numeric", month, day: "numeric", timeZone: "UTC" },
  );
}

export function isoDate(input: DateInput): string {
  const p = parts(input);
  if (!p) return input instanceof Date ? "" : input;
  return p.d === undefined ? `${pad(p.y, 4)}-${pad(p.m)}` : `${pad(p.y, 4)}-${pad(p.m)}-${pad(p.d)}`;
}
