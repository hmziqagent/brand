import { extname } from "node:path";
import { normalizeComment, tokenizeComments, unseenSince } from "../comments.ts";
import type { Comment, Finding, GateContext } from "../types.ts";

export const message =
  "comments are not allowed: say it with a name, a type or a check; history goes in the commit message";

const invariant = /^why:\s+\S/;
const deprecated = /^@deprecated(?:\s+[\s\S]*\S)?$/;
const reference = /^\/\/\/\s*<reference\b/;
const type = /^@type\s+\{[\s\S]*\}$/;
const viteIgnore = /^@vite-ignore$/;
const js = new Set([".js", ".mjs", ".cjs"]);
const blockWhy = new Set([".css", ".html", ".astro", ".svelte", ".jsx", ".tsx"]);

function exportFollows(source: string, from: number) {
  let i = from;
  while (i < source.length && /\s/.test(source[i] ?? "")) i++;
  return source.startsWith("export", i);
}

const isJsdoc = (comment: Comment) => comment.kind === "block" && comment.text.startsWith("/**");

const isViteIgnore = (comment: Comment, text: string) => comment.kind === "block" && viteIgnore.test(text);

function allowed(comment: Comment, source: string, context: GateContext, file: string) {
  if (comment.kind === "shebang") return context.bin;
  const text = normalizeComment(comment.text);
  if (isViteIgnore(comment, text)) return true;
  if (comment.kind === "line" && (invariant.test(text) || reference.test(comment.text))) return true;
  if (
    comment.kind === "block" &&
    !comment.text.includes("\n") &&
    invariant.test(text) &&
    blockWhy.has(extname(file).toLowerCase())
  )
    return true;
  if (isJsdoc(comment) && type.test(text) && js.has(extname(file).toLowerCase())) return true;
  return isJsdoc(comment) && deprecated.test(text) && exportFollows(source, comment.end);
}

export const clip = (text: string) => (text.length > 60 ? `${text.slice(0, 59)}…` : text);

export function comments(file: string, source: string, context: GateContext): Finding[] {
  const unseen = unseenSince(file, context.previous);
  const found: Finding[] = [];
  for (const comment of tokenizeComments(file, source)) {
    if (allowed(comment, source, context, file)) continue;
    const text = normalizeComment(comment.text);
    if (unseen(text)) found.push({ rule: "comments", file, line: comment.line, message, snippet: clip(text) });
  }
  return found;
}
