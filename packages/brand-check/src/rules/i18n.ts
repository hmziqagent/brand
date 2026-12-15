import { blankComments, classLists, splitToken } from "../classes.ts";
import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";

export const literalMessage = "literal UI text; render a brand or project message and let a labels prop override it";
export const rtlMessage = 'physical direction class; use the logical one so the layout follows dir="rtl"';
export const intlMessage = "Intl call without an explicit locale; pass the current locale";
export const messagesMessage = "import each message from its own module and call it while rendering";
export const linksMessage = "hand-built locale prefix; build the link with the locale link helper";

const markupFile = /\.(?:svelte|astro)$/;
const scriptFile = /\.(?:[cm]?[jt]sx?|svelte|astro)$/;

const blank = (text: string): string => text.replace(/[^\n]/g, " ");

type Script = { start: number; end: number; text: string; module: boolean; client: boolean };
type Regions = { markup: string; scripts: Script[] };

const scriptTag = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const styleTag = /<style\b[^>]*>[\s\S]*?<\/style>/g;

function blankRange(text: string, start: number, end: number): string {
  return text.slice(0, start) + blank(text.slice(start, end)) + text.slice(end);
}

export function regions(file: string, source: string): Regions {
  if (!markupFile.test(file))
    return { markup: "", scripts: [{ start: 0, end: source.length, text: source, module: true, client: false }] };
  let markup = source;
  const scripts: Script[] = [];
  if (file.endsWith(".astro")) {
    const front = /^\s*---\r?\n([\s\S]*?)\r?\n---/.exec(source);
    if (front) {
      const start = front.index + front[0].indexOf(front[1] ?? "");
      scripts.push({ start, end: start + (front[1] ?? "").length, text: front[1] ?? "", module: false, client: false });
      markup = blankRange(markup, front.index, front.index + front[0].length);
    }
  }
  for (const match of source.matchAll(scriptTag)) {
    const at = match.index ?? 0;
    const attrs = match[1] ?? "";
    const body = match[2] ?? "";
    const start = at + match[0].indexOf(">") + 1;
    scripts.push({
      start,
      end: start + body.length,
      text: body,
      module: file.endsWith(".svelte") && /\bmodule\b|context\s*=\s*["']module["']/.test(attrs),
      client: file.endsWith(".astro"),
    });
    markup = blankRange(markup, at, at + match[0].length);
  }
  for (const match of source.matchAll(styleTag))
    markup = blankRange(markup, match.index ?? 0, (match.index ?? 0) + match[0].length);
  return { markup, scripts };
}

const ALLOWED = new Set(
  [
    "github",
    "gitlab",
    "rss",
    "atom",
    "hmziq",
    "x",
    "esc",
    "ctrl",
    "cmd",
    "alt",
    "shift",
    "enter",
    "tab",
    "k",
    "⌘k",
    "ctrl k",
    "⌘",
    "/",
    "npm",
    "bun",
    "pnpm",
    "yarn",
    "json",
    "css",
    "html",
    "svg",
    "png",
    "pdf",
    "kb",
    "mb",
    "v",
    "escape",
    "esc",
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright",
    "home",
    "end",
    "pageup",
    "pagedown",
    "svelte",
    "astro",
    "typescript",
    "javascript",
    "react",
    "vue",
    "markdown",
  ].map((word) => word.toLowerCase()),
);

const letters = /\p{L}/u;
const nonAscii = /[^\p{ASCII}]/u;

function isAllowed(text: string): boolean {
  const clean = text.replace(/\s+/g, " ").trim();
  return !letters.test(clean) || ALLOWED.has(clean.toLowerCase()) || /^&[a-z]+;$/i.test(clean);
}

const looksLikeClasses = (text: string): boolean =>
  text
    .trim()
    .split(/\s+/)
    .every((token) => /^[!-]?[a-z0-9@[\]()&>*:_/.%#,=+'"~|-]+$/.test(token));

const looksLikeLink = (text: string): boolean => /^(?:[/#?.]|https?:|mailto:|tel:|data:|\$|@)/.test(text.trim());

export function isProse(text: string): boolean {
  const clean = text.replace(/\$\{[^}]*\}/g, " ").trim();
  if (clean === "" || isAllowed(clean) || looksLikeLink(clean)) return false;
  if (looksLikeClasses(clean) && !nonAscii.test(clean)) return false;
  return /\s/.test(clean) || /^\p{Lu}/u.test(clean) || nonAscii.test(clean.replace(/[…·—–’“”«»،؟]/g, ""));
}

const quoted = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;

const comparedBefore = /(?:[=!]==?|\bcase|\bin)\s*$/;
const comparedAfter = /^\s*(?:[=!]==?|:(?!\s*["'`]))/;

function compared(code: string, start: number, end: number): boolean {
  return (
    comparedBefore.test(code.slice(Math.max(0, start - 12), start)) || comparedAfter.test(code.slice(end, end + 6))
  );
}

function proseStrings(code: string, offset: number): { at: number; text: string }[] {
  const out: { at: number; text: string }[] = [];
  for (const match of code.matchAll(quoted)) {
    const text = match[1] ?? match[2] ?? match[3] ?? "";
    const start = match.index ?? 0;
    if (compared(code, start, start + match[0].length)) continue;
    if (isProse(text)) out.push({ at: offset + start, text });
  }
  return out;
}

const textAttribute =
  /\s(aria-label|aria-description|aria-placeholder|aria-roledescription|aria-valuetext|placeholder|title|alt|label)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const skipTags = /<(code|pre|kbd|samp|svg|math|textarea)\b[\s\S]*?<\/\1>/g;

function closeBrace(spans: [number, number][], depth: number, start: number, i: number): number {
  if (depth === 0) {
    spans.push([0, i + 1]);
    return 0;
  }
  if (depth === 1) spans.push([start, i + 1]);
  return depth - 1;
}

function braceSpans(segment: string): [number, number][] {
  const spans: [number, number][] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < segment.length; i++) {
    const c = segment[i];
    if (c === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (c === "}") depth = closeBrace(spans, depth, start, i);
  }
  if (depth > 0) spans.push([start, segment.length]);
  return spans;
}

type Push = (at: number, snippet: string) => void;

const continuation = /^[\s)\]}]*(?:=>|&&|\|\||\?|:)/;
const codeLike =
  /===|!==|&&|\|\||=>|\?\.|\b\w+\.\w+\(|(?:\?|:|\(|&&|\|\||=)\s*$|^\s*[)\]};:]|;\s*\n|\breturn\b|\bif\s*\(/;

function segmentFindings(scan: string, push: Push): void {
  for (const match of scan.matchAll(/>([^<>]+)</g)) {
    const segment = match[1] ?? "";
    const offset = (match.index ?? 0) + 1;
    let rest = segment;
    for (const [start, end] of braceSpans(segment)) {
      for (const hit of proseStrings(segment.slice(start, end), offset + start)) push(hit.at, hit.text);
      rest = blankRange(rest, start, end);
    }
    if (letters.test(rest) && !isAllowed(rest) && !continuation.test(rest.trim()) && !codeLike.test(rest))
      push(offset + rest.search(/\S/), rest);
  }
}

function attributeFindings(scan: string, push: Push): void {
  for (const match of scan.matchAll(textAttribute)) {
    const value = match[2] ?? match[3] ?? "";
    if (letters.test(value) && !isAllowed(value)) push(match.index ?? 0, `${match[1]}="${value}"`);
  }
}

function expressionFindings(scan: string, push: Push): void {
  for (const match of scan.matchAll(/([\w:-]+)=\{([^{}]*)\}/g)) {
    if (
      /^(?:class|className|href|src|srcset|id|for|data-[\w-]+|style|variant|size|type|role|as|name|value)$/.test(
        match[1] ?? "",
      )
    )
      continue;
    const offset = (match.index ?? 0) + (match[1] ?? "").length + 2;
    for (const hit of proseStrings(match[2] ?? "", offset)) push(hit.at, hit.text);
  }
}

function textFindings(file: string, markup: string, source: string): Finding[] {
  const found: Finding[] = [];
  let scan = markup;
  for (const match of markup.matchAll(skipTags))
    scan = blankRange(scan, match.index ?? 0, (match.index ?? 0) + match[0].length);
  const push: Push = (at, snippet) =>
    found.push({
      rule: "literal-text",
      file,
      line: lineAt(source, at),
      message: literalMessage,
      snippet: snippet.trim().slice(0, 120),
    });
  segmentFindings(scan, push);
  attributeFindings(scan, push);
  expressionFindings(scan, push);
  return found;
}

const propsDestructure = /(?:let|const)\s*\{([\s\S]*?)\}\s*(?::[^=;]+)?=\s*(?:\$props\(\)|Astro\.props)/g;

const defaultValue = /\b\w+\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g;

function scriptDefaults(file: string, script: Script, source: string): Finding[] {
  const found: Finding[] = [];
  for (const match of script.text.matchAll(propsDestructure)) {
    const body = match[1] ?? "";
    const bodyAt = script.start + (match.index ?? 0) + match[0].indexOf(body);
    const hits = [...body.matchAll(defaultValue)].filter((def) => isProse((def[1] ?? "").slice(1, -1)));
    for (const def of hits)
      found.push({
        rule: "literal-text",
        file,
        line: lineAt(source, bodyAt + (def.index ?? 0)),
        message: literalMessage,
        snippet: (def[1] ?? "").slice(1, -1).slice(0, 120),
      });
  }
  return found;
}

function defaultFindings(file: string, scripts: Script[], source: string): Finding[] {
  return scripts.flatMap((script) => scriptDefaults(file, script, source));
}

export function literalText(file: string, source: string): Finding[] {
  if (!markupFile.test(file)) return [];
  const clean = blankComments(file, source);
  const { markup, scripts } = regions(file, clean);
  const seen = new Set<string>();
  return [...textFindings(file, markup, source), ...defaultFindings(file, scripts, source)]
    .filter((finding) => {
      const key = `${finding.line}:${finding.snippet}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
}

const PHYSICAL: [RegExp, string][] = [
  [/^-?(?:scroll-)?m[lr]-/, "ms-/me-"],
  [/^-?(?:scroll-)?p[lr]-/, "ps-/pe-"],
  [/^-?(?:left|right)-/, "start-/end-"],
  [/^border-[lr](?:-|$)/, "border-s/border-e"],
  [/^rounded-(?:[lr]|tl|tr|bl|br)(?:-|$)/, "rounded-s/-e/-ss/-se/-es/-ee"],
  [/^text-(?:left|right)$/, "text-start/text-end"],
  [/^float-(?:left|right)$/, "float-start/float-end"],
  [/^clear-(?:left|right)$/, "clear-start/clear-end"],
];
const directedGradient = /^bg-(?:linear|gradient)-to-(?:l|r|tl|tr|bl|br)$|to_(?:left|right)\b/;
const safeArea = /^-?(?:p[se]|m[se]|start|end|inset-[se]|scroll-[mp][se])-.*safe-area-inset-(?:left|right)/;
const centered = /^-?translate-x-(?:1\/2|\[-?50%\])$/;
const sideVariant =
  /^(?:rtl|ltr|(?:group-|peer-)?data-\[(?:side|position|vaul-drawer-direction)=|(?:group-|peer-)?data-side|\[\[data-(?:side|position)=)/;

function rtlToken(token: string, list: readonly string[]): string | undefined {
  const { utility, variants } = splitToken(token);
  const bare = utility.replace(/^!/, "").replace(/!$/, "");
  if (variants.some((variant) => sideVariant.test(variant))) return undefined;
  if (safeArea.test(bare))
    return "safe-area-inset-left/right is physical; pick the inset for the inline side in an rtl: variant";
  if (directedGradient.test(bare))
    return list.some((other) => other.startsWith("rtl:"))
      ? undefined
      : "directional gradient needs an rtl: counterpart";
  if (
    /^-?(?:left|right)-(?:1\/2|\[50%\])$/.test(bare) &&
    list.some((other) => centered.test(splitToken(other).utility))
  )
    return undefined;
  const hit = PHYSICAL.find(([pattern]) => pattern.test(bare));
  return hit ? `use ${hit[1]}` : undefined;
}

export function rtl(file: string, source: string): Finding[] {
  const found: Finding[] = [];
  const clean = blankComments(file, source);
  for (const list of classLists(clean)) {
    const tokens = list.text.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      const hint = rtlToken(token, tokens);
      if (hint)
        found.push({
          rule: "rtl",
          file,
          line: lineAt(clean, list.at),
          message: `${rtlMessage} (${hint})`,
          snippet: token,
        });
    }
  }
  return found;
}

const intlChecks: [RegExp, string][] = [
  [/["'`]en-US["'`]/g, "hard-coded en-US"],
  [
    /\.toLocale(?:String|DateString|TimeString|LowerCase|UpperCase)\(\s*(?:\)|undefined\b)/g,
    "toLocale*() without a locale",
  ],
  [/new\s+Intl\.\w+\(\s*(?:\)|undefined\b|\[\s*\]|,)/g, "new Intl.*() without a locale"],
  [/\.localeCompare\(\s*[^,()]+(?:\([^()]*\))?\s*\)/g, "localeCompare without a locale"],
];

export function intl(file: string, source: string): Finding[] {
  if (!scriptFile.test(file)) return [];
  const clean = blankComments(file, source);
  const found: Finding[] = [];
  for (const script of regions(file, clean).scripts)
    for (const [pattern, why] of intlChecks)
      for (const match of script.text.matchAll(pattern))
        found.push({
          rule: "intl",
          file,
          line: lineAt(clean, script.start + (match.index ?? 0)),
          message: `${intlMessage} (${why})`,
          snippet: match[0],
        });
  return found;
}

const importFrom = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
const barrel = /(?:^|\/)paraglide\/messages(?:\.js)?$|\/messages\/_index(?:\.js)?$|^\$paraglide\/messages(?:\.js)?$/;
const messageModule = /(?:^\$paraglide|\/paraglide)\/messages\/[\w$]+(?:\.js)?$/;

function moduleDepthCalls(text: string, names: readonly string[]): number[] {
  if (names.length === 0) return [];
  const call = new RegExp(`\\b(?:${names.join("|")})\\s*\\(`, "g");
  const hits: number[] = [];
  for (const match of text.matchAll(call)) {
    const before = text.slice(0, match.index ?? 0);
    const depth = (before.match(/\{/g) ?? []).length - (before.match(/\}/g) ?? []).length;
    const statement = before.slice(Math.max(before.lastIndexOf(";"), before.lastIndexOf("\n\n")));
    if (depth <= 0 && !statement.includes("=>") && !/\bfunction\b/.test(statement)) hits.push(match.index ?? 0);
  }
  return hits;
}

type MessagePush = (at: number, snippet: string, why: string) => void;

function importedNames(what: string): string[] {
  return what
    .replace(/[{}]/g, "")
    .split(",")
    .map(
      (name) =>
        name
          .trim()
          .split(/\s+as\s+/)
          .pop()
          ?.trim() ?? "",
    )
    .filter((local) => /^[\w$]+$/.test(local));
}

function checkImport(script: Script, match: RegExpMatchArray, push: MessagePush): string[] {
  const spec = match[2] ?? "";
  const what = match[1] ?? "";
  const at = script.start + (match.index ?? 0);
  const isBarrel = barrel.test(spec);
  const isModule = messageModule.test(spec);
  if (isBarrel) push(at, spec, "no messages.js or _index.js barrel");
  if (/paraglide/.test(spec) && /\*\s+as\s+m\b|\{\s*m\s*\}/.test(what)) push(at, spec, "no m namespace");
  if (!isBarrel && !isModule) return [];
  if (script.client) push(at, spec, "client scripts read text from server-rendered data-* attributes");
  return importedNames(what);
}

function scriptMessages(script: Script, push: MessagePush): void {
  const names = [...script.text.matchAll(importFrom)].flatMap((match) => checkImport(script, match, push));
  if (!script.module) return;
  for (const at of moduleDepthCalls(script.text, names))
    push(script.start + at, script.text.slice(at, at + 40), "called at module scope");
}

export function messages(file: string, source: string): Finding[] {
  if (!scriptFile.test(file)) return [];
  const clean = blankComments(file, source);
  const found: Finding[] = [];
  const push: MessagePush = (at, snippet, why) =>
    found.push({ rule: "messages", file, line: lineAt(clean, at), message: `${messagesMessage} (${why})`, snippet });
  for (const script of regions(file, clean).scripts) scriptMessages(script, push);
  return found;
}

const LOCALE_CODES = "ar|en|fr|de|es|ur|fa|he|tr|id|ms|bn|hi|ru|zh|ja|ko|pt|it|nl|sv|pl|uk|ps|ku|sd|ug|dv|yi";
const linkChecks: [RegExp, string][] = [
  [
    new RegExp(`\\bhref\\s*=\\s*\\{?\\s*["'\`]/(?:${LOCALE_CODES})(?:-[A-Za-z]{2,4})?(?:/|\\$|["'\`?#])`, "g"),
    "literal locale prefix",
  ],
  [/`\/\$\{\s*(?:locale|lang|language|getLocale\(\))\s*\}/g, "prefix built from the locale"],
  [/["']\/["']\s*\+\s*(?:locale|lang|language|getLocale\(\))\b/g, "prefix built from the locale"],
];

export function localeLinks(file: string, source: string): Finding[] {
  if (!scriptFile.test(file) || /(^|\/)i18n\/routing\.ts$/.test(file)) return [];
  const clean = blankComments(file, source);
  const found: Finding[] = [];
  for (const [pattern, why] of linkChecks)
    for (const match of clean.matchAll(pattern))
      found.push({
        rule: "locale-links",
        file,
        line: lineAt(clean, match.index ?? 0),
        message: `${linksMessage} (${why})`,
        snippet: match[0],
      });
  return found;
}
