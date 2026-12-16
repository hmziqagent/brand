import { blankComments } from "../classes.ts";
import { normalizeComment, tokenizeComments, unseenSince } from "../comments.ts";
import { lineAt } from "../files.ts";
import { clip } from "./comments.ts";
import type { Finding, GateContext } from "../types.ts";

export const message =
  'suppressions are not honored here: fix the code, or exempt the path in your brand config (brand.config.ts or package.json "brand")';

const markers = [
  "brand-check-ignore",
  "neutral-ignore",
  "svelte-ignore",
  "eslint-disable",
  "eslint-enable",
  "oxlint-disable",
  "oxlint-enable",
  "@ts-ignore",
  "@ts-nocheck",
  "prettier-ignore",
  "oxfmt-ignore",
  "biome-ignore",
  "stylelint-disable",
  "istanbul ignore",
  "c8 ignore",
  "v8 ignore",
  "@vite-ignore",
];
const expectError = "@ts-expect-error";
const described = /@ts-expect-error(?:[ \t]*:[ \t]*|[ \t]+)\S/g;
const markupFile = /\.(?:astro|svelte|html|[jt]sx)$/;
const allowAttribute = /data-brand-allow\s*=/g;

function allowLines(file: string, source: string) {
  if (!markupFile.test(file)) return [];
  const text = blankComments(file, source);
  return [...text.matchAll(allowAttribute)].map((m) => {
    const at = m.index ?? 0;
    const start = text.lastIndexOf("\n", at) + 1;
    const end = text.indexOf("\n", at);
    return { line: lineAt(source, at), text: text.slice(start, end < 0 ? text.length : end).trim() };
  });
}

function suppressed(text: string): boolean {
  if (text.trim() === "@vite-ignore") return false;
  if (markers.some((marker) => text.includes(marker))) return true;
  if (!text.includes(expectError)) return false;
  return [...text.matchAll(described)].length !== text.split(expectError).length - 1;
}

export function suppressions(file: string, source: string, context: GateContext): Finding[] {
  const unseen = unseenSince(file, context.previous);
  const found: Finding[] = [];
  for (const comment of tokenizeComments(file, source)) {
    const text = normalizeComment(comment.text);
    if (suppressed(text) && unseen(text))
      found.push({ rule: "suppressions", file, line: comment.line, message, snippet: clip(text) });
  }
  const before: Map<string, number> = new Map();
  for (const { text } of context.previous === undefined ? [] : allowLines(file, context.previous))
    before.set(text, (before.get(text) ?? 0) + 1);
  for (const { line, text } of allowLines(file, source)) {
    const left = before.get(text) ?? 0;
    if (left) before.set(text, left - 1);
    else found.push({ rule: "suppressions", file, line, message, snippet: clip(text) });
  }
  return found;
}
