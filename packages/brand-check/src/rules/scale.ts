import { blankComments, classLists, utilityOf } from "../classes.ts";
import { lineAt } from "../files.ts";
import { cssRegions } from "./colors.ts";
import type { Finding } from "../types.ts";

export const message =
  "off the 11 spacing steps (0 1 2 3 4 6 8 12 16 24 32); a value between two steps goes to the larger one";
const messages = {
  padding: "padding is a whole step; only margins take px",
  type: "text off the 13 styles (text-xs, -sm, -code, -base, -body, -lg, -lede, -xl, -section, -headline, -title, -figure, -display)",
  leading: "line height comes from the text style; only leading-none on glyph boxes",
  tracking: "letter spacing comes from the text style",
  weight: "weight is font-normal, font-medium or font-semibold",
  weightTokens: "weight tokens are 300, 400, 500 or 600, the same in every theme",
  lockedToken: "locked brand scale token; keep the values from @hmziqrs/brand-core/system.css",
  family:
    "font is font-sans, font-heading or font-mono (code only), and weight font-normal, font-medium or font-semibold",
  radius:
    "radius is a role: rounded-button, -control, -control-inner, -chip, -card, -card-inner, -overlay, -overlay-inner, -pill or -none",
  shadow: "shadow is shadow-none, shadow-raised or shadow-overlay",
  names:
    "stock radius or shadow name; use the role (rounded-button, -control, -control-inner, -chip, -card, -card-inner, -overlay, -overlay-inner, -pill; shadow-raised, -overlay)",
};

const rhythm = "p|px|py|ps|pe|pt|pr|pb|pl|m|mx|my|ms|me|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y";
const box = "size|h|w|min-h|min-w|max-h|max-w";
const half = new RegExp(`(?<![\\w-])-?(?:${rhythm}|${box})-\\d*\\.5(?![\\w.])`, "g");
const fixed = new RegExp(`(?<![\\w-])-?(?:${rhythm})-\\[-?\\d*\\.?\\d+(?:px|rem)\\]`, "g");

const steps = new Set(["0", "1", "2", "3", "4", "6", "8", "12", "16", "24", "32"]);
const side = "(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee))?";
const spacing = new RegExp(`^-?(?:${rhythm})-(\\d+)$`);
const paddingPx = /^(?:p|px|py|ps|pe|pt|pr|pb|pl)-px$/;
const namedSize = /^text-[2-9]xl$/;
const leadingModifier =
  /^text-(?:xs|sm|base|lg|xl|[2-9]xl|code|body|lede|section|headline|title|figure|display|\[[^\]]*\d[^\]]*\])\/(?!none$).+$/;
const arbitrarySize = /^text-\[(.+)\]$/;
const leading = /^leading-(?:[\w.]+|\[[^\]\s]+\])$/;
const tracking = /^-?tracking-(?:[\w.]+|\[[^\]\s]+\])$/;
const weight = /^font-(?:thin|extralight|light|bold|extrabold|black|\[\d[^\]]*\])$/;
const font =
  /^font-(?!stretch-|features-|(?:family|size|weight|style|variant|kerning|synthesis|display|optical-sizing|feature-settings|variation-settings)$)[\w[(]/;
const brandFont = /^font-(?:normal|medium|semibold|sans|heading|mono)$/;
const radiusRole = new RegExp(
  `^rounded${side}-(?:button|control|control-inner|chip|card|card-inner|overlay|overlay-inner|pill|none|full|\\(--[\\w-]+\\))$`,
);
const roundedAny = new RegExp(`^rounded${side}-[\\w[(]`);
const shadowRole = /^shadow-(?:none|raised|overlay)$/;
const typeProperty = /^\[(?:font-size|line-height|letter-spacing|font-weight):(.+)\]$/;
const bareRadius = new RegExp(`^rounded${side}$`);
const arbitraryRadius = new RegExp(`^rounded${side}-\\[(.+)\\]$`);
const namedRadius = new RegExp(`^rounded${side}-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)$`);
const namedShadow = /^shadow-(?:2xs|xs|sm|md|lg|xl|2xl)$/;
const shapeProperty = /^\[(border-radius|box-shadow):(.+)\]$/;
const roleRadius = /var\(--radius-(?:button|control|control-inner|chip|card|card-inner|overlay|overlay-inner|pill)\)/;
const stockRadius = /var\(--radius-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)\)/;

const looksLikeClasses = (text: string) => {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return (
    tokens.length > 0 &&
    tokens.every((t) => /^[!-]?[a-z0-9@[\]()&>*:_/.%#,=+'"~|-]+$/.test(t)) &&
    tokens.some((t) => t.includes("-"))
  );
};
const geometry = (value: string) => /\d(?:em|cqw|cqi|cqh|pt|%)(?![\w])/.test(value.replace(/rem/g, ""));
const colorValue = /^(?:color:|var\(--(?!text)|#|oklch|rgb|hsl)/;

const scaleVerdict = (msg: string) => ({ rule: "scale" as const, message: msg });
const namesVerdict = { rule: "scale-names" as const, message: messages.names };

type Verdict = { rule: "scale" | "scale-names"; message: string } | null | undefined;

function typeVerdict(u: string): Verdict {
  const size = u.match(arbitrarySize)?.[1];
  if (size !== undefined)
    return colorValue.test(size) || !/\d/.test(size) || geometry(size) ? null : scaleVerdict(messages.type);
  if (leading.test(u)) return u === "leading-none" ? null : scaleVerdict(messages.leading);
  if (tracking.test(u)) return scaleVerdict(messages.tracking);
  if (weight.test(u)) return scaleVerdict(messages.weight);
  if (font.test(u) && !brandFont.test(u)) return scaleVerdict(messages.family);
  const typed = u.match(typeProperty)?.[1];
  if (typed !== undefined) return geometry(typed) ? null : scaleVerdict(messages.type);
  return undefined;
}

function spacingVerdict(u: string) {
  const step = u.match(spacing)?.[1];
  if (step !== undefined) return steps.has(step) ? null : scaleVerdict(message);
  if (paddingPx.test(u)) return scaleVerdict(messages.padding);
  if (namedSize.test(u)) return scaleVerdict(messages.type);
  if (leadingModifier.test(u)) return scaleVerdict(messages.leading);
  return typeVerdict(u);
}

function radiusVerdict(u: string, strong: boolean) {
  if (bareRadius.test(u)) return strong ? scaleVerdict(messages.radius) : null;
  const radius = u.match(arbitraryRadius)?.[1];
  if (radius !== undefined) {
    if (/^(?:inherit|[\d.]+%|[\d.]+em)$/.test(radius) || roleRadius.test(radius)) return null;
    return stockRadius.test(radius) && !/var\(--radius\)/.test(radius) ? namesVerdict : scaleVerdict(messages.radius);
  }
  if (namedRadius.test(u)) return namesVerdict;
  if (roundedAny.test(u) && !radiusRole.test(u)) return scaleVerdict(messages.radius);
  return undefined;
}

function shadowVerdict(u: string, strong: boolean) {
  if (u.startsWith("shadow-[")) return scaleVerdict(messages.shadow);
  if (namedShadow.test(u)) return namesVerdict;
  if (u === "shadow") return strong ? namesVerdict : null;
  if (/^shadow-[\w(]/.test(u) && !shadowRole.test(u)) return scaleVerdict(messages.shadow);
  return undefined;
}

function shapeVerdict(u: string) {
  const shape = u.match(shapeProperty);
  if (!shape) return undefined;
  if (shape[1] === "box-shadow") return scaleVerdict(messages.shadow);
  const val = shape[2] ?? "";
  return geometry(val) || roleRadius.test(val) ? null : scaleVerdict(messages.radius);
}

function judge(u: string, strong: boolean): { rule: "scale" | "scale-names"; message: string } | null {
  for (const verdict of [spacingVerdict(u), radiusVerdict(u, strong), shadowVerdict(u, strong), shapeVerdict(u)]) {
    if (verdict !== undefined) return verdict;
  }
  return null;
}

const declaration =
  /(?<![\w-])(border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius|box-shadow)\s*:\s*([^;}]+)/g;
const typeDeclaration = /(?<![\w-])(font-weight|font-size)\s*:\s*([^;{}]+)(?=[;}]|$)/g;
const weightToken = /(--font-weight-[\w-]+)\s*:\s*([^;{}]+)/g;
const weightValue = /^(?:300|400|500|600)$/;
const brandWeight = /^(?:inherit|initial|unset|normal|var\(--font-weight-(?:normal|medium|semibold)\))$/;
const fixedSize = /\d(?:px|rem|vw|vh|vmin|vmax|svh|dvh|lvh)(?![\w])/;
const style = /<style\b[^>]*>([\s\S]*?)<\/style>/g;

function radiusPasses(value: string) {
  return value
    .split(/[\s/]+/)
    .filter(Boolean)
    .every(
      (part) =>
        /^(?:0|inherit|initial|unset|9999px|999px|[\d.]+(?:%|em|cqw|cqi|cqh))$/.test(part) ||
        /^var\(--radius-(?:button|control|control-inner|chip|card|card-inner|overlay|overlay-inner|pill)\)$/.test(part),
    );
}

function shadowPasses(value: string) {
  if (/^(?:none|inherit|initial|unset|var\(--shadow-(?:raised|overlay)\))$/.test(value)) return true;
  if (/^0 0 0 [\d.]+px\b/.test(value) && !value.includes("inset")) return true;
  return value.includes("cqw") && !/\d(?:px|rem|em)\b/.test(value.replace(/\b0 /g, ""));
}

function scanTokens(file: string, source: string): Finding[] {
  const found: Finding[] = [];
  for (const pattern of [half, fixed]) {
    for (const m of source.matchAll(pattern))
      found.push({ rule: "scale", file, line: lineAt(source, m.index ?? 0), message, snippet: m[0] });
  }
  return found;
}

function scanPart(file: string, source: string, part: { at: number; text: string }, strong: boolean): Finding[] {
  const found: Finding[] = [];
  for (const m of part.text.matchAll(/\S+/g)) {
    const utility = utilityOf(m[0]);
    const verdict = judge(utility, strong);
    if (verdict) found.push({ ...verdict, file, line: lineAt(source, part.at + (m.index ?? 0)), snippet: utility });
  }
  return found;
}

function scanClassLists(file: string, source: string, text: string): Finding[] {
  const found: Finding[] = [];
  for (const list of classLists(text)) {
    if (list.kind === "literal" && !looksLikeClasses(list.text)) continue;
    const strong = list.kind !== "literal";
    for (const part of list.parts) found.push(...scanPart(file, source, part, strong));
  }
  return found;
}

function scanCssBlocks(file: string, source: string, text: string, css: boolean): Finding[] {
  if (/\.tsx?$/.test(file)) return [];
  const found: Finding[] = [];
  const blocks = css
    ? [{ at: 0, body: text }]
    : [...text.matchAll(style)].map((m) => {
        const body = m[1] ?? "";
        return { at: (m.index ?? 0) + m[0].indexOf(body), body };
      });
  for (const { at, body } of blocks) {
    for (const m of body.matchAll(declaration)) {
      const value = (m[2] ?? "")
        .replace(/\s+/g, " ")
        .replace(/\s*!important\s*$/, "")
        .trim();
      const shadow = m[1] === "box-shadow";
      if (shadow ? shadowPasses(value) : radiusPasses(value)) continue;
      found.push({
        rule: "scale",
        file,
        line: lineAt(source, at + (m.index ?? 0)),
        message: shadow ? messages.shadow : messages.radius,
        snippet: `${m[1] ?? ""}: ${value}`,
      });
    }
  }
  return found;
}

const isSystemCss = (file: string) => /brand-core[/\\]system\.css$/.test(file);
const lockedToken =
  /(?<![\w-])(--(?:text-(?:xs|sm|base|lg|xl|[2-9]xl|code|body|lede|section|headline|title|figure|display)|radius-(?:button|control|control-inner|chip|card|card-inner|overlay|overlay-inner|pill)))\s*:\s*([^;{}]+)/g;

function scanLockedTokens(file: string, source: string, at: number, body: string): Finding[] {
  if (isSystemCss(file)) return [];
  const found: Finding[] = [];
  for (const m of body.matchAll(lockedToken)) {
    const value = (m[2] ?? "").replace(/\s+/g, " ").trim();
    found.push({
      rule: "scale",
      file,
      line: lineAt(source, at + (m.index ?? 0)),
      message: messages.lockedToken,
      snippet: `${m[1] ?? ""}: ${value}`,
    });
  }
  return found;
}

function scanTypeRegions(file: string, source: string, text: string): Finding[] {
  const found: Finding[] = [];
  for (const { at, body } of cssRegions(file, text)) {
    found.push(...scanLockedTokens(file, source, at, body));
    for (const m of body.matchAll(weightToken)) {
      const value = (m[2] ?? "").replace(/\s+/g, " ").trim();
      if (!weightValue.test(value))
        found.push({
          rule: "scale",
          file,
          line: lineAt(source, at + (m.index ?? 0)),
          message: messages.weightTokens,
          snippet: `${m[1] ?? ""}: ${value}`,
        });
    }
    for (const m of body.matchAll(typeDeclaration)) {
      const value = (m[2] ?? "").replace(/\s*!important\s*$/, "").trim();
      const isWeight = m[1] === "font-weight";
      if (isWeight ? brandWeight.test(value) : geometry(value) || !fixedSize.test(value)) continue;
      found.push({
        rule: "scale",
        file,
        line: lineAt(source, at + (m.index ?? 0)),
        message: isWeight ? messages.weight : messages.type,
        snippet: `${m[1] ?? ""}: ${value}`,
      });
    }
  }
  return found;
}

export function scanScale(file: string, source: string): Finding[] {
  const css = file.endsWith(".css");
  const text = blankComments(file, source);
  const found = [
    ...scanTokens(file, source),
    ...scanClassLists(file, source, text),
    ...scanCssBlocks(file, source, text, css),
    ...scanTypeRegions(file, source, text),
  ];
  return found.sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
}

export const scale = (file: string, source: string): Finding[] =>
  scanScale(file, source).filter((f) => f.rule === "scale");

export const scaleNames = (file: string, source: string): Finding[] =>
  scanScale(file, source).filter((f) => f.rule === "scale-names");
