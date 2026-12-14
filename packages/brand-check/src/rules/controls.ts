import { blankComments } from "../classes.ts";
import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";

const controlTag = /<(?:button|input|select|textarea|Button|IconButton|Input)\b[^>]*>/g;
const switchRole = /\brole\s*=\s*["']switch["']/;
const pillRadius = /\brounded-pill\b/;

export const pillMessage = "use rounded-control on controls, not rounded-pill";

export function controls(file: string, source: string): Finding[] {
  if (!/\.(?:svelte|astro|tsx|jsx|html)$/.test(file)) return [];
  const clean = blankComments(file, source);
  const found: Finding[] = [];
  for (const match of clean.matchAll(controlTag)) {
    const tag = match[0];
    if (switchRole.test(tag)) continue;
    const hit = pillRadius.exec(tag);
    if (!hit) continue;
    const at = (match.index ?? 0) + hit.index;
    found.push({ rule: "controls", file, line: lineAt(clean, at), message: pillMessage, snippet: hit[0] });
  }
  return found;
}
