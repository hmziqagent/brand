import { formatNumber } from "./format.ts";

export type PluralTemplates = Partial<Record<Intl.LDMLPluralRule, string>>;

const COUNT = "{count}";

function sampleFor(rules: Intl.PluralRules, category: Intl.LDMLPluralRule): number | undefined {
  for (let n = 0; n <= 1000; n++) if (rules.select(n) === category) return n;
  return undefined;
}

function templateOf(text: string, sample: number): string {
  const digits = String(sample);
  const at = text.lastIndexOf(digits);
  if (at === -1) return text;
  const before = text.charAt(at - 1);
  const after = text.charAt(at + digits.length);
  if (/\d/.test(before) || /\d/.test(after)) return text;
  return text.slice(0, at) + COUNT + text.slice(at + digits.length);
}

export function pluralTemplates(render: (count: number) => string, locale: string): PluralTemplates {
  const rules = new Intl.PluralRules(locale);
  const out: PluralTemplates = {};
  for (const category of rules.resolvedOptions().pluralCategories) {
    const sample = sampleFor(rules, category);
    if (sample !== undefined) out[category] = templateOf(render(sample), sample);
  }
  return out;
}

export function pluralTemplatesAttr(render: (count: number) => string, locale: string): string {
  return JSON.stringify(pluralTemplates(render, locale));
}

function parse(source: string | PluralTemplates | undefined): string | PluralTemplates {
  if (source === undefined) return "";
  if (typeof source !== "string") return source;
  if (!source.startsWith('{"')) return source;
  try {
    return JSON.parse(source) as PluralTemplates;
  } catch {
    return source;
  }
}

export function pickPlural(source: string | PluralTemplates | undefined, count: number, locale: string): string {
  const templates = parse(source);
  const template =
    typeof templates === "string"
      ? templates
      : (templates[new Intl.PluralRules(locale).select(count)] ?? templates.other ?? "");
  return template.split(COUNT).join(formatNumber(count, locale));
}
