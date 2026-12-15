import { changeSegments, shortLine, type ChangeSegment } from "@hmziqrs/brand-core/changelog";
import { pickPlural } from "@hmziqrs/brand-core/i18n/plural";
import { fill } from "@hmziqrs/brand-core/strings";

const pageLocale = (): string => document.documentElement.lang || "en";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeHref = (href: string | undefined): string => {
  const value = (href ?? "").trim();
  if (!value) return "";
  return /^(?:https?:|mailto:|\/|#)/i.test(value) ? value : "";
};

const run = (segments: ChangeSegment[]): string =>
  segments
    .map((s) =>
      s.kind === "code"
        ? `<code class="rounded-control bg-muted px-1 font-mono text-[0.9em] text-foreground">${escape(s.value)}</code>`
        : s.kind === "bold"
          ? `<strong class="font-semibold text-foreground">${run(s.inner ?? [])}</strong>`
          : s.kind === "link"
            ? `<a href="${escape(safeHref(s.href))}" target="_blank" rel="noopener" class="font-medium text-foreground underline decoration-brand-ink/60 decoration-1 underline-offset-4 hover:decoration-brand-ink">${escape(s.value)}</a>`
            : escape(s.value),
    )
    .join("");

export const wordsHtml = (text: string): string => run(changeSegments(text));

export const changeHtml = (item: string | { text: string; sub: readonly string[] }): string =>
  typeof item === "string"
    ? wordsHtml(item)
    : `${wordsHtml(item.text)}<ul class="mt-2 flex flex-col gap-1 border-s border-border ps-3 text-sm text-foreground/85">${item.sub.map((line) => `<li>${wordsHtml(line)}</li>`).join("")}</ul>`;

export function paintNotes(notes: HTMLElement) {
  const summary = notes.dataset.variant === "summary";
  const open = notes.hasAttribute("data-open");
  const cls = summary ? notes.dataset.summaryClass : notes.dataset.groupedClass;
  if (cls !== undefined) notes.className = cls;
  notes.querySelector("[data-release-summary]")?.toggleAttribute("hidden", !summary || open);
  notes.querySelector("[data-release-rest]")?.toggleAttribute("hidden", summary && !open);
  const toggle = notes.querySelector<HTMLElement>("[data-release-toggle]");
  if (!toggle) return;
  toggle.hidden = !summary;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector("[data-icon='down']")?.toggleAttribute("hidden", open);
  toggle.querySelector("[data-icon='up']")?.toggleAttribute("hidden", !open);
  const n = notes.querySelectorAll("[data-change]:not([hidden])").length;
  const label = toggle.querySelector("[data-label]");
  if (label)
    label.textContent = open
      ? (toggle.dataset.hide ?? "")
      : fill(pickPlural(toggle.dataset.show, n, pageLocale()), { count: n, s: n === 1 ? "" : "s" });
}

export function setSpot(root: HTMLElement, spot: string | null) {
  if ((root.dataset.spot ?? null) === spot) return;
  if (spot) root.dataset.spot = spot;
  else delete root.dataset.spot;
  for (const el of root.querySelectorAll<HTMLElement>("[data-spot]"))
    el.toggleAttribute("data-lit", el.dataset.spot === spot);
  root.dispatchEvent(new CustomEvent("spot-change", { detail: { spot }, bubbles: true }));
}

type ReleaseFilter = { raw: string; q: string; kind: string; allKinds: string; keep: number; searching: boolean };

function readReleaseFilter(root: HTMLElement): ReleaseFilter {
  const raw = root.querySelector<HTMLInputElement>("[data-release-search] input")?.value ?? "";
  const filters = root.querySelector<HTMLElement>("[data-slot='release-filters']");
  const allKinds = filters?.dataset.all ?? "";
  const kind = filters?.querySelector<HTMLElement>("[data-slot='topic-chips']")?.dataset.value ?? allKinds;
  const keep = root.dataset.keep ? Number(root.dataset.keep) : Infinity;
  const q = raw.trim().toLowerCase();
  return { raw, q, kind, allKinds, keep, searching: q.length > 0 };
}

function filterItem(
  item: HTMLElement,
  { q, kind, allKinds }: ReleaseFilter,
): { counts: Record<string, number>; total: number } {
  const counts: Record<string, number> = {};
  for (const group of item.querySelectorAll<HTMLElement>("[data-group]")) {
    const groupKind = group.dataset.group ?? "";
    let hits = 0;
    for (const change of group.querySelectorAll<HTMLElement>("[data-change]")) {
      const hit = (kind === allKinds || groupKind === kind) && (!q || (change.dataset.words ?? "").includes(q));
      change.hidden = !hit;
      if (hit) hits++;
    }
    group.hidden = hits === 0;
    counts[groupKind] = hits;
  }
  return { counts, total: Object.values(counts).reduce((a, b) => a + b, 0) };
}

function updateHeads(item: HTMLElement, counts: Record<string, number>) {
  for (const tag of item.querySelectorAll<HTMLElement>("[data-head-kind]")) {
    const n = counts[tag.dataset.headKind ?? ""] ?? 0;
    tag.hidden = n === 0;
    const label = tag.querySelector("[data-slot='tag']");
    if (label) label.textContent = `${tag.dataset.headKind} ${n}`;
  }
}

function prepareNotes(item: HTMLElement, fold: boolean, folded: HTMLElement[]) {
  const notes = item.querySelector<HTMLElement>("[data-slot='release-notes']");
  if (!notes) return;
  notes.dataset.variant = fold ? "summary" : "grouped";
  const first = notes.querySelector<HTMLElement>("[data-change]:not([hidden])");
  const summary = notes.querySelector("[data-release-summary]");
  if (summary && first) summary.textContent = shortLine(first.dataset.plain ?? "");
  paintNotes(notes);
  if (fold) folded.push(notes);
}

function updateEmpty(root: HTMLElement, shown: number, filter: ReleaseFilter) {
  const empty = root.querySelector<HTMLElement>("[data-release-empty]");
  if (!empty) return;
  empty.hidden = shown > 0;
  const words = empty.querySelector("[data-q]");
  if (words) words.textContent = filter.raw;
  const where = empty.querySelector("[data-in]");
  if (where)
    where.textContent =
      filter.kind !== filter.allKinds ? ` ${fill(empty.dataset.inWords ?? "", { kind: filter.kind })}` : "";
}

function updateOpenAll(root: HTMLElement, folded: HTMLElement[]) {
  const all = root.querySelector<HTMLElement>("[data-release-open-all]");
  if (!all) return;
  const allOpen = folded.length > 0 && folded.every((notes) => notes.hasAttribute("data-open"));
  all.hidden = folded.length === 0;
  all.setAttribute("aria-pressed", String(allOpen));
  const label = all.querySelector("[data-label]");
  if (label)
    label.textContent = allOpen
      ? (all.dataset.fold ?? "")
      : fill(pickPlural(all.dataset.open, folded.length, pageLocale()), { count: folded.length });
}

export function applyReleases(root: HTMLElement) {
  const filter = readReleaseFilter(root);
  const folded: HTMLElement[] = [];
  let shown = 0;
  let last: HTMLElement | null = null;
  for (const item of root.querySelectorAll<HTMLElement>("[data-release]")) {
    const { counts, total } = filterItem(item, filter);
    updateHeads(item, counts);
    item.hidden = total === 0;
    item.removeAttribute("data-last");
    if (item.hidden) continue;
    const fold = !filter.searching && shown >= filter.keep;
    shown++;
    last = item;
    prepareNotes(item, fold, folded);
    item.toggleAttribute("data-folded", fold);
    item.toggleAttribute(
      "data-shut",
      fold && !item.querySelector("[data-slot='release-notes']")?.hasAttribute("data-open"),
    );
    for (const picture of item.querySelectorAll<HTMLElement>("[data-release-picture]")) picture.hidden = fold;
  }
  last?.setAttribute("data-last", "");
  updateEmpty(root, shown, filter);
  updateOpenAll(root, folded);
}

let spotsWired = false;

export function wireSpots() {
  if (spotsWired) return;
  spotsWired = true;
  document.addEventListener("pointerover", (event) => {
    const el = (event.target as Element | null)?.closest?.<HTMLElement>("[data-spot]");
    const root = el?.closest<HTMLElement>("[data-spots]");
    if (el && root) setSpot(root, el.dataset.spot ?? null);
  });
  document.addEventListener("pointerout", (event) => {
    const el = (event.target as Element | null)?.closest?.<HTMLElement>("[data-spot]");
    if (!el || (event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) return;
    const root = el.closest<HTMLElement>("[data-spots]");
    if (root) setSpot(root, null);
  });
}

let wired = false;

export function wireReleases() {
  if (wired) return;
  wired = true;
  const rootOf = (el: EventTarget | null) =>
    el instanceof Element ? el.closest<HTMLElement>("[data-releases]") : null;

  document.addEventListener("input", (event) => {
    const root = rootOf(event.target);
    if (root && event.target instanceof Element && event.target.closest("[data-release-search]")) applyReleases(root);
  });
  document.addEventListener("topic-change", (event) => {
    const root = rootOf(event.target);
    if (root && event.target instanceof Element && event.target.closest("[data-slot='release-filters']"))
      applyReleases(root);
  });
  document.addEventListener("release-toggle", (event) => {
    const root = rootOf(event.target);
    if (root) applyReleases(root);
  });
  document.addEventListener("click", (event) => {
    const button = (event.target as Element | null)?.closest?.<HTMLElement>("[data-release-open-all]");
    const root = rootOf(button ?? null);
    if (!button || !root) return;
    const open = button.getAttribute("aria-pressed") !== "true";
    for (const item of root.querySelectorAll<HTMLElement>("[data-release][data-folded]:not([hidden])")) {
      item.querySelector("[data-slot='release-notes']")?.toggleAttribute("data-open", open);
    }
    applyReleases(root);
  });
}
