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

function parts(input: DateInput): Parts | undefined {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return undefined;
    return { y: input.getUTCFullYear(), m: input.getUTCMonth() + 1, d: input.getUTCDate() };
  }
  const s = input.trim();
  const day = ISO_DAY.exec(s);
  if (day) {
    const [y, m, d] = [Number(day[1]), Number(day[2]), Number(day[3])];
    return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? { y, m, d } : undefined;
  }
  const month = ISO_MONTH.exec(s);
  if (month) {
    const [y, m] = [Number(month[1]), Number(month[2])];
    return m >= 1 && m <= 12 ? { y, m } : undefined;
  }
  if (ISO_TIME.test(s)) return parts(new Date(s));
  return undefined;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function formatDate(input: DateInput, { month = "short", locale = "en" }: FormatDateOptions = {}): string {
  const p = parts(input);
  if (!p) return input instanceof Date ? "" : input;
  const date = new Date(Date.UTC(p.y, p.m - 1, p.d ?? 1));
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
  return p.d === undefined ? `${p.y}-${pad(p.m)}` : `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}
