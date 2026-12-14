import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { blankComments, classLists, utilityOf, type ClassList } from "../classes.ts";
import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";

export const message = "Tailwind generates nothing for this class: the utility or its value is not in the theme";
const varMessage =
  "this custom property is declared nowhere: not a theme token, not set in any stylesheet, style or script";

export interface Tailwind {
  known: (candidate: string) => boolean;
  utility: (candidate: string) => boolean;
  defined: Set<string>;
  vars: Set<string>;
}

type TailwindNode = {
  __unstable__loadDesignSystem(
    css: string,
    options: { base: string },
  ): Promise<{
    theme: { entries(): Iterable<[string, unknown]> };
    candidatesToCss(candidates: string[]): (string | null)[];
    parseCandidate(candidate: string): Iterable<unknown>;
  }>;
  compile(
    css: string,
    options: { base: string; onDependency: () => void },
  ): Promise<{ build(candidates: string[]): string }>;
};

function resolveNode(from: string) {
  const require = createRequire(from);
  for (const host of [null, "@tailwindcss/vite", "@tailwindcss/postcss", "@tailwindcss/cli"]) {
    try {
      return (host ? createRequire(require.resolve(host)) : require).resolve("@tailwindcss/node");
    } catch {}
  }
  throw new Error(
    `The classes rule needs Tailwind v4 (@tailwindcss/node, or @tailwindcss/vite) installed where ${from} can resolve it`,
  );
}

const selector = /\.(-?[_a-zA-Z][\w-]*)/g;
const styleBlock = /<style\b[^>]*>([\s\S]*?)<\/style>/g;
const quotedSelector = /["'`][^"'`\n]*?\.(-?[_a-zA-Z][\w-]*)/g;
const classListCall = /classList\.(?:add|remove|toggle|replace|contains)\(([^)]*)\)/g;
const declaredVar = /(?:--([\w-]+)["'`]?\s*:|setProperty\(\s*["'`]--([\w-]+)|style:--([\w-]+))/g;
const runtimeVar = /^(?:(?:tw|bits|radix|reka|embla|starwind|anchor|available)-|transform-origin$)/;

export function harvest(file: string, source: string, into: Set<string>, vars: Set<string>) {
  for (const m of source.matchAll(declaredVar)) {
    const name = m[1] ?? m[2] ?? m[3];
    if (name !== undefined) vars.add(name);
  }
  const text = blankComments(file, source);
  const css = file.endsWith(".css") ? text : [...text.matchAll(styleBlock)].map((m) => m[1] ?? "").join("\n");
  for (const m of css.matchAll(selector)) if (m[1] !== undefined) into.add(m[1]);
  if (file.endsWith(".css")) return;
  for (const m of source.matchAll(quotedSelector)) if (m[1] !== undefined) into.add(m[1]);
  for (const m of source.matchAll(classListCall))
    for (const q of (m[1] ?? "").matchAll(/["'`]([\w-]+)["'`]/g)) if (q[1] !== undefined) into.add(q[1]);
}

export async function loadTailwind(stylesheet: string | readonly string[], cwd: string): Promise<Tailwind> {
  const sheets = (typeof stylesheet === "string" ? [stylesheet] : [...stylesheet]).map((s) => resolve(cwd, s));
  const firstSheet = sheets[0];
  if (firstSheet === undefined) throw new Error("The classes rule needs a stylesheet");
  const node: TailwindNode = await import(pathToFileURL(resolveNode(firstSheet)).href);
  const css = sheets.map((s) => `@import ${JSON.stringify(s)};`).join("\n");
  const base = dirname(firstSheet);
  const design = await node.__unstable__loadDesignSystem(css, { base });
  const compiled = await node.compile(css, { base, onDependency: () => {} });
  const defined: Set<string> = new Set();
  const vars: Set<string> = new Set();
  for (const [key] of design.theme.entries()) vars.add(key.slice(2));
  harvest("built.css", compiled.build([]), defined, vars);
  for (const sheet of sheets) harvest(sheet, await readFile(sheet, "utf8"), defined, vars);
  const memo = (test: (candidate: string) => boolean) => {
    const cache: Map<string, boolean> = new Map();
    return (candidate: string) => {
      let ok = cache.get(candidate);
      if (ok === undefined) {
        try {
          ok = test(candidate);
        } catch {
          ok = false;
        }
        cache.set(candidate, ok);
      }
      return ok;
    };
  };
  const known = memo((candidate) => design.candidatesToCss([candidate])[0] != null);
  const utility = memo((candidate) => [...design.parseCandidate(candidate)].length > 0);
  return { known, utility, defined, vars };
}

const notClasses = (source: string, at: number, length: number) =>
  /(?:[!=]==?|\bcase|\bin)\s*$/.test(source.slice(Math.max(0, at - 12), at - 1)) ||
  /^\s*(?:[!=]==?|:(?!:)|\bin\b)/.test(source.slice(at + length + 1, at + length + 8));

function collectQuoted(
  expression: string,
  part: { at: number; text: string },
  start: number,
  source: string,
  out: { at: number; text: string }[],
) {
  for (const q of expression.matchAll(/'([^'\n]*)'|`([^`]*)`|"([^"\n]*)"/g)) {
    const inner = q[1] ?? q[2] ?? q[3] ?? "";
    const at = part.at + start + (q.index ?? 0) + 1;
    if (!notClasses(source, at, inner.length))
      out.push({ at, text: inner.replace(/\$\{[^}]*\}/g, (m) => " ".repeat(m.length)) });
  }
}

function attributeParts(part: { at: number; text: string }, source: string) {
  const out: { at: number; text: string }[] = [];
  let text = "";
  let depth = 0;
  let start = 0;
  for (let i = 0; i < part.text.length; i++) {
    const c = part.text[i];
    if (c === "{") {
      if (depth++ === 0) start = i;
      text += " ";
    } else if (c === "}" && depth > 0) {
      if (--depth === 0) {
        collectQuoted(part.text.slice(start, i + 1), part, start, source, out);
      }
      text += " ";
    } else text += depth ? " " : c;
  }
  out.push({ at: part.at, text });
  return out;
}

const classLike = /^[!-]?[a-z0-9@[\]()&>*:_/.%#,=+'"~|-]+$/;

type ClassContext = {
  file: string;
  source: string;
  text: string;
  tailwind: Tailwind;
  declared: { defined: Set<string>; vars: Set<string> };
  ban: ReadonlySet<string> | undefined;
  found: Finding[];
  custom: (u: string) => boolean;
  variantName: (token: string) => boolean;
  undeclared: (token: string) => string[];
};

function tokenMatches(part: { at: number; text: string }, text: string) {
  return [...part.text.matchAll(/\S+/g)].filter((m) => {
    const start = part.at + (m.index ?? 0);
    const end = start + m[0].length;
    return (
      !/[-:/[(]$/.test(m[0]) &&
      !/[{}'"`$\\]/.test(m[0]) &&
      text[end] !== "$" &&
      text[end] !== "{" &&
      text[start - 1] !== "}"
    );
  });
}

function literalPasses(tokens: RegExpMatchArray[], tailwind: Tailwind): boolean {
  if (tokens.length < 2) return false;
  if (!tokens.every((m) => classLike.test(m[0].replace(/\[[^\]]*\]/g, "[]")))) return false;
  return tokens.some((m) => tailwind.known(m[0]));
}

function reportToken(ctx: ClassContext, token: string, line: number, kind: ClassList["kind"], count: number) {
  const u = utilityOf(token);
  const base = u.split("/")[0] ?? u;
  if (ctx.ban?.has(base)) {
    ctx.found.push({
      rule: "classes",
      file: ctx.file,
      line,
      message: `banned class "${base}" in this scope`,
      snippet: token,
    });
    return;
  }
  if (ctx.custom(u)) return;
  if (ctx.tailwind.known(token)) {
    for (const name of ctx.undeclared(token))
      ctx.found.push({ rule: "classes", file: ctx.file, line, message: varMessage, snippet: `${token} (--${name})` });
    return;
  }
  if (!ctx.tailwind.utility(u) && !ctx.tailwind.known(u)) return;
  if (kind === "group" && count === 1 && ctx.variantName(token)) return;
  ctx.found.push({ rule: "classes", file: ctx.file, line, message, snippet: token });
}

function scanClassList(ctx: ClassContext, list: ClassList) {
  let parts = list.parts;
  if (list.kind === "attribute")
    parts = parts.flatMap((p) => (p.text.includes("{") ? attributeParts(p, ctx.text) : [p]));
  else if (list.kind !== "apply") parts = parts.filter((p) => !notClasses(ctx.text, p.at, p.text.length));
  for (const part of parts) {
    const tokens = tokenMatches(part, ctx.text);
    if (!tokens.length) continue;
    if (list.kind === "literal" && !literalPasses(tokens, ctx.tailwind)) continue;
    for (const m of tokens)
      reportToken(ctx, m[0], lineAt(ctx.source, part.at + (m.index ?? 0)), list.kind, tokens.length);
  }
}

export function classes(
  file: string,
  source: string,
  tailwind: Tailwind,
  declared: { defined: Set<string>; vars: Set<string> },
  ban?: ReadonlySet<string>,
): Finding[] {
  const text = blankComments(file, source);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ctx: ClassContext = {
    file,
    source,
    text,
    tailwind,
    declared,
    ban,
    found: [],
    custom: (u) => declared.defined.has(u) || tailwind.defined.has(u) || /^(?:group|peer)(?:\/[\w-]+)?$/.test(u),
    variantName: (token) => new RegExp(`(?:["'\\x60]|[\\s{,])${escape(token)}["'\\x60]?\\s*:`).test(text),
    undeclared: (token) =>
      [...token.matchAll(/(?:var\(|\()--([\w-]+)/g)]
        .map((m) => m[1] ?? "")
        .filter(
          (name) => name !== "" && !runtimeVar.test(name) && !declared.vars.has(name) && !tailwind.vars.has(name),
        ),
  };
  for (const list of classLists(text)) scanClassList(ctx, list);
  return ctx.found.sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
}
