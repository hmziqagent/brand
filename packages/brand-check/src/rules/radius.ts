import { blankComments, classLists, splitToken, utilityOf } from "../classes.ts";
import { lineAt } from "../files.ts";
import { regions } from "./i18n.ts";
import type { Finding } from "../types.ts";

export const concentricMessage = "inner radius must be the outer radius minus the inset";

type RadiusHit = { token: string; role: string; px: number; at: number };
type ClassToken = { token: string; at: number };
type Sides = { top: number; end: number; bottom: number; start: number };
type Side = keyof Sides;

const RADII: Record<string, number> = {
  "rounded-button": 8,
  "rounded-control": 8,
  "rounded-control-inner": 4,
  "rounded-chip": 4,
  "rounded-card": 14,
  "rounded-card-inner": 6,
  "rounded-overlay": 14,
  "rounded-overlay-inner": 10,
  "rounded-pill": 9999,
  "rounded-full": 9999,
  "rounded-none": 0,
};

const SPACING = 4;
const sideToken = /^(p|px|py|ps|pe|pt|pb|pl|pr)-([0-9]+)$/;
const SIDE_SETS: Record<string, readonly Side[]> = {
  p: ["top", "end", "bottom", "start"],
  px: ["start", "end"],
  py: ["top", "bottom"],
  ps: ["start"],
  pe: ["end"],
  pl: ["start"],
  pr: ["end"],
  pt: ["top"],
  pb: ["bottom"],
};

function collectTokens(part: { at: number; text: string }, tagAt: number, out: ClassToken[]): void {
  for (const match of part.text.matchAll(/\S+/g)) {
    const { utility, variants } = splitToken(match[0]);
    if (variants.length > 0) continue;
    out.push({ token: utilityOf(utility), at: tagAt + part.at + (match.index ?? 0) });
  }
}

function tokensOf(raw: string, tagAt: number): ClassToken[] {
  const out: ClassToken[] = [];
  for (const list of classLists(raw)) {
    for (const part of list.parts) collectTokens(part, tagAt, out);
  }
  return out;
}

function radiusOf(tokens: readonly ClassToken[]): RadiusHit | undefined {
  const hits: RadiusHit[] = [];
  for (const { token, at } of tokens) {
    const px = RADII[token];
    if (px !== undefined) hits.push({ token, role: token.slice("rounded-".length), px, at });
  }
  if (hits.length === 0 || new Set(hits.map((hit) => hit.token)).size > 1) return undefined;
  return hits.at(-1);
}

function applySideSet(sides: Sides, name: string, px: number): boolean {
  const keys = SIDE_SETS[name];
  if (keys === undefined) return false;
  for (const side of keys) sides[side] = px;
  return true;
}

function uniformInset(sides: Sides): number | undefined {
  const values = [sides.top, sides.end, sides.bottom, sides.start];
  if (values.every((value) => value === values[0])) return sides.top;
  return undefined;
}

function insetOf(tokens: readonly ClassToken[]): number | undefined {
  const sides: Sides = { top: 0, end: 0, bottom: 0, start: 0 };
  let saw = false;
  for (const { token } of tokens) {
    const match = sideToken.exec(token);
    if (!match?.[1] || match[2] === undefined) continue;
    if (applySideSet(sides, match[1], Number(match[2]) * SPACING)) saw = true;
  }
  return saw ? uniformInset(sides) : undefined;
}

function expectedToken(outer: string, inset: number): { token: string; px: number } | undefined {
  const outerPx = RADII[outer];
  if (outerPx === 8 && inset === 4) return { token: "rounded-control-inner", px: 4 };
  if (outerPx === 14 && inset === 4) return { token: "rounded-overlay-inner", px: 10 };
  if (outerPx === 14 && inset === 8) return { token: "rounded-card-inner", px: 6 };
  if (outerPx === 8 && inset === 8) return { token: "rounded-none", px: 0 };
  return undefined;
}

const voidTags = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

type OpenTag = { name: string; radius?: RadiusHit; inset?: number };
type Tag = { start: number; end: number; closing: boolean; name: string; selfClosing: boolean; raw: string };

function commentEnd(src: string, at: number): number | undefined {
  if (!src.startsWith("<!--", at)) return undefined;
  const close = src.indexOf("-->", at + 4);
  return close < 0 ? src.length : close + 3;
}

function tagHead(src: string, at: number): { closing: boolean; name: string; attrStart: number } | undefined {
  const next = src[at + 1] ?? "";
  const closing = next === "/";
  const first = closing ? (src[at + 2] ?? "") : next;
  if (!/[A-Za-z]/.test(first)) return undefined;
  const start = at + (closing ? 2 : 1);
  let end = start;
  while (end < src.length && /[A-Za-z0-9:_.-]/.test(src[end] ?? "")) end++;
  return { closing, name: src.slice(start, end), attrStart: end };
}

function findTagEnd(src: string, from: number): number {
  let quote = "";
  let braces = 0;
  for (let i = from; i < src.length; i++) {
    const c = src[i] ?? "";
    if (quote) {
      if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") braces++;
    else if (c === "}") braces = Math.max(0, braces - 1);
    else if (c === ">" && braces === 0) return i;
  }
  return -1;
}

function nextTag(src: string, from: number): Tag | undefined {
  let i = from;
  while (i < src.length) {
    const at = src.indexOf("<", i);
    if (at < 0) return undefined;
    const skip = commentEnd(src, at);
    if (skip !== undefined) {
      i = skip;
      continue;
    }
    const head = tagHead(src, at);
    if (head === undefined) {
      i = at + 1;
      continue;
    }
    const end = findTagEnd(src, head.attrStart);
    if (end < 0) return undefined;
    const raw = src.slice(at, end + 1);
    return { start: at, end: end + 1, closing: head.closing, name: head.name, selfClosing: /\/\s*>$/.test(raw), raw };
  }
  return undefined;
}

function outerRadius(stack: readonly OpenTag[]): OpenTag | undefined {
  for (let i = stack.length - 1; i >= 0; i--) {
    const open = stack[i];
    if (open?.radius) return open;
  }
  return undefined;
}

function nestedFinding(
  file: string,
  clean: string,
  radius: RadiusHit,
  outer: OpenTag | undefined,
): Finding | undefined {
  if (!outer?.radius || outer.inset === undefined) return undefined;
  const expected = expectedToken(outer.radius.token, outer.inset);
  if (!expected || radius.px === expected.px) return undefined;
  return {
    rule: "radius-nesting",
    file,
    line: lineAt(clean, radius.at),
    message: `${concentricMessage}: ${radius.token} inside ${outer.radius.token} with ${outer.inset}px inset should be ${expected.token}`,
    snippet: radius.token,
  };
}

const EXEMPT_CHILD = new Set(["none", "pill", "full", "chip"]);

function closeTag(stack: OpenTag[], name: string): void {
  const closeAt = stack.findLastIndex((open) => open.name === name);
  if (closeAt >= 0) stack.length = closeAt;
}

function pushTag(stack: OpenTag[], tag: Tag, radius: RadiusHit | undefined, inset: number | undefined): void {
  stack.push({
    name: tag.name,
    radius: radius && !EXEMPT_CHILD.has(radius.role) ? radius : undefined,
    inset,
  });
}

export function radiusNesting(file: string, source: string): Finding[] {
  if (!/\.(?:svelte|astro|html)$/.test(file)) return [];
  const clean = blankComments(file, source);
  const markup = regions(file, clean).markup;
  const found: Finding[] = [];
  const stack: OpenTag[] = [];
  let i = 0;
  while (i < markup.length) {
    const tag = nextTag(markup, i);
    if (!tag) break;
    i = tag.end;
    if (tag.closing) {
      closeTag(stack, tag.name);
      continue;
    }
    if (voidTags.has(tag.name.toLowerCase())) continue;
    const tokens = tokensOf(tag.raw, tag.start);
    const radius = radiusOf(tokens);
    const inset = insetOf(tokens);
    if (radius && !EXEMPT_CHILD.has(radius.role)) {
      const finding = nestedFinding(file, clean, radius, outerRadius(stack));
      if (finding) found.push(finding);
    }
    if (!tag.selfClosing) pushTag(stack, tag, radius, inset);
  }
  return found;
}
