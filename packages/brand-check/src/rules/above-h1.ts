import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";

export const message = "text above the page's h1; a page opens with its h1";

const markupFile = /\.(?:svelte|astro)$/;
const banned = `${["eye", "brow"].join("")}|${["kick", "er"].join("")}`;
const preHeadingTag = new RegExp(`<(?:${banned})\\b[^>]*>`, "gi");
const preHeadingProp = new RegExp(`<[A-Z][\\w.]*\\b[^>]*\\b(?:${banned})\\s*=`, "gi");
const h1Tag = /<h1\b/i;

function stripNonMarkup(source: string): string {
  return source
    .replace(/^---[\s\S]*?---/, (m) => " ".repeat(m.length))
    .replace(/<(script|style|svelte:head)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => " ".repeat(m.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length));
}

export function aboveH1Source(file: string, source: string): Finding[] {
  if (!markupFile.test(file)) return [];
  const cleaned = stripNonMarkup(source);
  const found: Finding[] = [];
  const seen = new Set<number>();
  const report = (at: number, snippet: string) => {
    const line = lineAt(source, at);
    if (seen.has(line)) return;
    seen.add(line);
    found.push({ rule: "above-h1", file, line, message, snippet: snippet.trim().slice(0, 140) });
  };

  for (const match of cleaned.matchAll(preHeadingProp)) {
    report(match.index, match[0]);
  }

  const h1 = h1Tag.exec(cleaned);
  if (h1) {
    const before = cleaned.slice(0, h1.index);
    for (const match of before.matchAll(preHeadingTag)) {
      report(match.index, match[0]);
    }
  }

  return found.sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
}
