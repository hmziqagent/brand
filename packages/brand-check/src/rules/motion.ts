import { blankComments, splitToken } from "../classes.ts";
import { lineAt } from "../files.ts";
import type { Finding } from "../types.ts";
const interaction = /(^|-)(hover|active|focus|focus-visible|focus-within|pressed)$/;
const movement = /^-?(translate|scale|rotate)-/;
const interactionPseudo = /:(hover|active|focus|focus-visible|focus-within)\b/i;
const cssMovement = /transform\s*:\s*[^;}]*\b(?:translate|scale|rotate)/i;
const cssStandalone = /(?:^|[;{\s])(?:translate|scale|rotate)\s*:[^;}]*/i;
const cssWeight = /(?:^|[;{\s])font-weight\s*:[^;}]*/i;
const weight = /^font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;
const stateVariant = /^(?:dark|light|open|checked)$/;
const dataVariant = /^(?:group-|peer-)?(?:data|aria)-/;
const boxes = [
  /^(?:p|px|py|ps|pe|pt|pr|pb|pl|gap|gap-x|gap-y)-/,
  /^border(?:-[xytrblse])?(?:-\d+)?$/,
  /^text-(?:xs|sm|base|lg|xl|[2-9]xl|code|body|lede|section|headline|title|figure|display)$/,
  /^(?:leading|tracking)-/,
];

export const message = "moves on hover, press or focus; feedback is color only";
export const zoomMessage = "overlays fade in and out; zoom is banned";
export const slideMessage = "only sheets and drawers slide in from an edge; overlays fade";
const zoomAnimation = /^zoom-(?:in|out)(?:-|$)/;
const slideAnimation = /^slide-(?:in|out)-(?:from|to)-/;
const edgeFile = /(^|[\\/])(?:sheet|drawer)(?=[-./\\]|$)/;
export const shiftMessage = "changes size on hover, press, focus or state; feedback is color only";
const cssShifts: [RegExp, string][] = [
  [cssMovement, message],
  [cssStandalone, message],
  [cssWeight, shiftMessage],
];

const tokens = (line: string): { token: string; utility: string; variants: string[] }[] =>
  line
    .split(/[\s"'`{}(),]+/)
    .map((token) => ({ token, ...splitToken(token) }))
    .filter(({ variants }) => variants.length > 0);

function utilities(file: string, source: string): Finding[] {
  const found: Finding[] = [];
  source.split("\n").forEach((line, i) => {
    for (const { token, utility, variants } of tokens(line)) {
      const bare = utility.replace(/^!/, "").replace(/!$/, "");
      const interactive = variants.some((v) => interaction.test(v));
      const stateful = variants.some((v) => interactive || stateVariant.test(v) || dataVariant.test(v));
      if (movement.test(utility) && interactive) {
        found.push({ rule: "motion", file, line: i + 1, message, snippet: utility });
      }
      if ((weight.test(bare) && stateful) || (boxes.some((re) => re.test(bare)) && interactive)) {
        found.push({ rule: "motion", file, line: i + 1, message: shiftMessage, snippet: token });
      }
    }
  });
  return found;
}

function cssHits(file: string, source: string, start: number, rule: RegExpMatchArray): Finding[] {
  return cssShifts.flatMap(([pattern, msg]) => {
    const hit = (rule[2] ?? "").match(pattern);
    if (!hit) return [];
    const at = start + (rule.index ?? 0) + rule[0].indexOf(hit[0]);
    return [{ rule: "motion" as const, file, line: lineAt(source, at), message: msg, snippet: hit[0] }];
  });
}

function css(file: string, source: string): Finding[] {
  if (/\.tsx?$/.test(file)) return [];
  const regions: [number, number][] = file.endsWith(".css")
    ? [[0, source.length]]
    : [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m): [number, number] => [
        (m.index ?? 0) + m[0].indexOf(m[1] ?? ""),
        (m.index ?? 0) + m[0].length,
      ]);
  const found: Finding[] = [];
  for (const [start, end] of regions) {
    const text = source.slice(start, end);
    for (const rule of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!interactionPseudo.test(rule[1] ?? "")) continue;
      found.push(...cssHits(file, source, start, rule));
    }
  }
  return found;
}

function animations(file: string, source: string): Finding[] {
  const found: Finding[] = [];
  source.split("\n").forEach((line, i) => {
    for (const token of line.split(/[\s"'`{}(),]+/)) {
      const bare = splitToken(token).utility.replace(/^!/, "").replace(/!$/, "");
      if (zoomAnimation.test(bare))
        found.push({ rule: "motion", file, line: i + 1, message: zoomMessage, snippet: token });
      else if (slideAnimation.test(bare) && !edgeFile.test(file))
        found.push({ rule: "motion", file, line: i + 1, message: slideMessage, snippet: token });
    }
  });
  return found;
}

export const motion = (file: string, source: string): Finding[] => {
  const clean = blankComments(file, source);
  return [...utilities(file, clean), ...css(file, clean), ...animations(file, clean)];
};
