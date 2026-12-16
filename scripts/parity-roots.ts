import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NOT_YET, type Piece } from "./parity-roster.ts";

type Kit = "svelte" | "astro";

const NO_ELEMENT_ROOT: Record<string, { kit: Kit | "both"; reason: string }> = {
  SiteHead: { kit: "both", reason: "head only: renders svelte:head and meta tags, no element to carry rest" },
  LocalizedHead: { kit: "both", reason: "head only: renders alternate links and the canonical link into head" },
  ThemeInit: { kit: "both", reason: "head only: an inline theme script that renders no element" },
  BrandDevCheck: { kit: "both", reason: "dev helper: renders no element of its own" },
  SiteLayout: { kit: "both", reason: "document shell: html and head around the page, no single element" },
  Sheet: { kit: "svelte", reason: "bits-ui provider: the Svelte file renders only a Root context, no element" },
  AlertDialog: { kit: "svelte", reason: "bits-ui provider: the Svelte file renders only a Root context, no element" },
  DropdownMenu: { kit: "svelte", reason: "bits-ui provider: the Svelte file renders only a Root context, no element" },
  Tooltip: { kit: "svelte", reason: "bits-ui provider: the Svelte file renders only a Root context, no element" },
  FirebaseAnalytics: {
    kit: "svelte",
    reason: "analytics bootstrap: the Svelte twin initializes in onMount and renders no element to carry rest",
  },
  TweaksInit: {
    kit: "svelte",
    reason: "tweaks bootstrap: the Svelte twin renders only a head script string, no element to carry rest",
  },
  Combobox: {
    kit: "svelte",
    reason: "bits-ui provider: the Svelte file renders only a Popover Root context, no element",
  },
};

const REST_SPREAD = /\{\.\.\.(rest|restProps|restAttrs)\}/;

function twinPaths(piece: Piece, root: string): [Kit, string, string | null][] {
  const astroFile = piece.astroFile ?? piece.svelteFile.replace(/\.svelte$/, ".astro");
  const svelte = piece.svelteFile.endsWith(".stories.svelte")
    ? null
    : join(root, "packages/brand-svelte/src/lib", piece.svelteFile);
  const astro =
    astroFile === NOT_YET || astroFile.endsWith(".stories.astro")
      ? null
      : join(root, "packages/brand-astro/src", astroFile);
  return [
    ["svelte", "Svelte", svelte],
    ["astro", "Astro", astro],
  ];
}

function exempt(piece: Piece, kit: Kit): boolean {
  const entry = NO_ELEMENT_ROOT[piece.name];
  return entry !== undefined && (entry.kit === "both" || entry.kit === kit);
}

function twinProblems(piece: Piece, label: string, path: string, root: string): string[] {
  const src = readFileSync(path, "utf8");
  const where = path.slice(root.length);
  const found: string[] = [];
  if (!REST_SPREAD.test(src)) found.push(`${piece.name}: ${label} twin does not spread rest onto its root (${where})`);
  if (!src.includes("data-slot")) found.push(`${piece.name}: ${label} twin sets no data-slot (${where})`);
  return found;
}

export function checkRootSurface(piece: Piece, root: string, problems: string[]): void {
  if (piece.svelteItem === NOT_YET || piece.astroItem === NOT_YET) return;
  for (const [kit, label, path] of twinPaths(piece, root)) {
    if (path === null || !existsSync(path) || exempt(piece, kit)) continue;
    problems.push(...twinProblems(piece, label, path, root));
  }
}
