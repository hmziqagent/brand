import { formatDate } from "./format.ts";
import { foldForSearch, matchesSearch } from "./i18n/format.ts";
import type { Tone } from "./tones.ts";

export type ChangeItem = string | { text: string; sub: readonly string[] };

export type ChangeGroup = readonly [kind: string, items: readonly ChangeItem[]];

export type ChangeRelease = {
  v: string;
  date: string;
  title?: string;
  yanked?: boolean;
  groups: readonly ChangeGroup[];
};

export type ChangeSpots = Record<string, Record<string, readonly (string | null)[]>>;

export type ChangeSegment = {
  kind: "text" | "code" | "bold" | "link";
  value: string;
  href?: string;
  inner?: ChangeSegment[];
};

export const KIND_ORDER = [
  "Added",
  "Changed",
  "Deprecated",
  "Removed",
  "Fixed",
  "Security",
  "Blog",
  "CI",
  "Tests",
  "Features",
];

export const KIND_TONE: Record<string, Tone> = {
  Added: "green",
  Changed: "blue",
  Deprecated: "warning",
  Removed: "red",
  Fixed: "yellow",
  Security: "info",
  Blog: "pink",
  CI: "teal",
  Tests: "purple",
  Features: "brand",
};

export const dateLabel = (iso: string, locale?: string): string => formatDate(iso, { locale });

export const dateTime = (iso: string): string => iso.replace(/-X+$/, "");

export const itemText = (item: ChangeItem): string => (typeof item === "string" ? item : item.text);

export const plainText = (s: string): string =>
  s
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

export const itemWords = (item: ChangeItem): string =>
  typeof item === "string" ? plainText(item) : [item.text, ...item.sub].map(plainText).join(" ");

export const changeCount = (release: ChangeRelease): number =>
  release.groups.reduce((n, [, items]) => n + items.length, 0);

export const kindCount = (releases: readonly ChangeRelease[], kind: string): number =>
  releases.reduce((n, r) => n + r.groups.filter(([k]) => k === kind).reduce((m, [, items]) => m + items.length, 0), 0);

export function kindsOf(releases: readonly ChangeRelease[]): string[] {
  const seen = new Set(releases.flatMap((r) => r.groups.map(([k]) => k)));
  return [...KIND_ORDER.filter((k) => seen.has(k)), ...[...seen].filter((k) => !KIND_ORDER.includes(k))];
}

export const itemMatches = (item: ChangeItem, query: string): boolean => matchesSearch(itemWords(item), query);

export const ALL_KINDS = "all";

export function narrowReleases<R extends ChangeRelease>(releases: readonly R[], kind: string, query: string): R[] {
  const q = foldForSearch(query);
  return releases
    .map((r) => ({
      ...r,
      groups: r.groups
        .filter(([k]) => kind === ALL_KINDS || k === kind)
        .map(([k, items]): ChangeGroup => [k, items.filter((i) => itemMatches(i, q))])
        .filter(([, items]) => items.length),
    }))
    .filter((r) => r.groups.length);
}

const TOKEN = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function changeSegments(s: string): ChangeSegment[] {
  const out: ChangeSegment[] = [];
  let at = 0;
  for (const m of s.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > at) out.push({ kind: "text", value: s.slice(at, i) });
    if (m[1] !== undefined) out.push({ kind: "bold", value: m[1], inner: changeSegments(m[1]) });
    else if (m[2] !== undefined) out.push({ kind: "code", value: m[2] });
    else if (m[3] !== undefined) out.push({ kind: "link", value: m[3], href: m[4] });
    at = i + m[0].length;
  }
  if (at < s.length) out.push({ kind: "text", value: s.slice(at) });
  return out;
}

export const shortLine = (s: string, max = 150): string =>
  s.length > max ? `${s.slice(0, max).replace(/\s\S*$/, "")}…` : s;

export const releaseSummary = (release: ChangeRelease): string =>
  shortLine(plainText(itemText(release.groups[0]?.[1][0] ?? "")));

export function spotFor(
  spots: ChangeSpots | undefined,
  full: ChangeRelease | undefined,
  kind: string,
  item: ChangeItem,
): string | null {
  if (!spots || !full) return null;
  const items = full.groups.find(([k]) => k === kind)?.[1];
  const i = items ? items.indexOf(item) : -1;
  return i < 0 ? null : (spots[full.v]?.[kind]?.[i] ?? null);
}

export function dragRoom(host: DOMRectReadOnly, box: DOMRectReadOnly, at: { x: number; y: number }, pad = 12) {
  return {
    left: host.left - (box.left - at.x) + pad,
    right: host.right - (box.right - at.x) - pad,
    top: host.top - (box.top - at.y) + pad,
    bottom: host.bottom - (box.bottom - at.y) - pad,
  };
}

export function dragClamp(value: number, low: number, high: number): number {
  return Math.max(Math.min(low, 0), Math.min(Math.max(high, 0), value));
}

const HEADING = /^\[?([^\]\s]+)\]?(?:\s+-\s+(\d{4}-\d{2}-(?:\d{2}|XX)))?(\s+\[YANKED\])?\s*$/i;

const LEGACY_LINE = /^(\d{4}-\d{2}-(?:\d{2}|XX))(?:\s+·\s+(.+))?$/;

function withSub(item: ChangeItem, line: string): ChangeItem {
  return typeof item === "string" ? { text: item, sub: [line] } : { text: item.text, sub: [...item.sub, line] };
}

function withMore(item: ChangeItem, line: string): ChangeItem {
  if (typeof item === "string") return `${item} ${line}`;
  const last = item.sub.length - 1;
  return last < 0
    ? { text: `${item.text} ${line}`, sub: item.sub }
    : { text: item.text, sub: item.sub.map((s, i) => (i === last ? `${s} ${line}` : s)) };
}

function readLine(groups: [string, ChangeItem[]][], line: string): void {
  const kind = /^### (.+)$/.exec(line)?.[1];
  if (kind) {
    groups.push([kind.trim(), []]);
    return;
  }
  const items = groups.at(-1)?.[1];
  if (!items) return;
  const top = /^[-*] (.+)$/.exec(line)?.[1];
  if (top) {
    items.push(top.trim());
    return;
  }
  const last = items.at(-1);
  if (last === undefined) return;
  const sub = /^\s+[-*] (.+)$/.exec(line)?.[1];
  const more = /^\s+(\S.*)$/.exec(line)?.[1];
  if (sub) items[items.length - 1] = withSub(last, sub.trim());
  else if (more) items[items.length - 1] = withMore(last, more.trim());
}

const unwrap = (s: string): string => s.replace(/^([_*])(.+)\1$/, "$2").trim();

function releaseMeta(heading: string, intro: string[]): { v: string; date: string; title?: string; yanked: boolean } {
  const head = HEADING.exec(heading.trim());
  const v = head?.[1] ?? heading.trim();
  const first = intro[0] ?? "";
  const legacy = head?.[2] ? null : LEGACY_LINE.exec(first);
  const date = head?.[2] ?? legacy?.[1];
  if (!date) throw new Error(`Changelog release ${v} needs a date: "## [${v}] - YYYY-MM-DD".`);
  const title = legacy ? legacy[2] : first;
  return { v, date, ...(title ? { title: unwrap(title) } : {}), yanked: Boolean(head?.[3]) };
}

function parseRelease(section: string): ChangeRelease {
  const lines = section.split("\n");
  const body = lines.slice(1);
  const end = body.findIndex((line) => line.startsWith("### "));
  const intro = (end < 0 ? body : body.slice(0, end))
    .map((line) => line.trim())
    .filter((line) => line && !/^\[[^\]]+\]:\s/.test(line));
  const { yanked, ...meta } = releaseMeta(lines[0] ?? "", intro);
  const groups: [string, ChangeItem[]][] = [];
  for (const line of body) readLine(groups, line);
  const filled = groups.filter(([, items]) => items.length > 0);
  if (!filled.length) throw new Error(`Changelog release ${meta.v} has no changes under a ### heading.`);
  return { ...meta, ...(yanked ? { yanked } : {}), groups: filled };
}

const isUnreleased = (section: string): boolean => /^\[?unreleased\]?\s*$/i.test(section.split("\n")[0]?.trim() ?? "");

export function parseChangelog(markdown: string): ChangeRelease[] {
  return markdown
    .split(/^## /m)
    .slice(1)
    .filter((section) => !isUnreleased(section))
    .map(parseRelease);
}

export function unreleasedChanges(markdown: string): ChangeGroup[] {
  const section = markdown.split(/^## /m).slice(1).find(isUnreleased);
  if (!section) return [];
  const groups: [string, ChangeItem[]][] = [];
  for (const line of section.split("\n").slice(1)) readLine(groups, line);
  return groups.filter(([, items]) => items.length > 0);
}

export function hasRelease(markdown: string, version: string): boolean {
  return parseChangelog(markdown).some((release) => release.v === version);
}

export type ChangelogSource = string | readonly ChangeRelease[];

export type ChangelogLabels = {
  release: readonly [one: string, many: string];
  change: readonly [one: string, many: string];
};

export type ChangelogPage = { releases: ChangeRelease[]; open: number; filters: boolean; numbers?: [string, string][] };

export type ChangelogSummary = { latest: ChangeRelease | undefined; releases: number; changes: number };

const releasesOf = (source: ChangelogSource): ChangeRelease[] =>
  typeof source === "string" ? parseChangelog(source) : [...source];

export function changelogSummary(source: ChangelogSource): ChangelogSummary {
  const releases = releasesOf(source);
  return {
    latest: releases[0],
    releases: releases.length,
    changes: releases.reduce((n, release) => n + changeCount(release), 0),
  };
}

export function changelogPage(
  source: ChangelogSource,
  options: { open?: number; labels?: ChangelogLabels } = {},
): ChangelogPage {
  const releases = releasesOf(source);
  const { changes } = changelogSummary(releases);
  const labels = options.labels ?? { release: ["Release", "Releases"], change: ["Change", "Changes"] };
  const word = (n: number, [one, many]: readonly [string, string]) => (n === 1 ? one : many);
  const page: ChangelogPage = { releases, open: options.open ?? 1, filters: releases.length >= 2 };
  if (releases.length >= 2)
    page.numbers = [
      [String(releases.length), word(releases.length, labels.release)],
      [String(changes), word(changes, labels.change)],
    ];
  return page;
}
