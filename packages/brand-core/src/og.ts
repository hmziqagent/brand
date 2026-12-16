import type { Ctx } from "../.social/parts.ts";
import { signedCard, signedSite } from "../.social/signed.ts";
import { coverSrc, type SiteEntry } from "./site-index.ts";
import type { SiteLike } from "./structured-data.ts";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_SIZE = { width: OG_WIDTH, height: OG_HEIGHT } as const;

export type OgCtx = Ctx;

export interface SignedSiteLike {
  name: string;
  byline?: string;
  symbol: string;
  host: string;
}

export type OgSiteLike = SiteLike;

export interface OgCoverLook {
  center: number;
  zoom: number;
  y: number;
  soft: number;
  sharp: number;
  blur: number;
  fadeFrom: number;
  fadeTo: number;
  veil: number;
}

export interface OgCoverData {
  data: Uint8Array;
  mime: string;
  look?: Partial<OgCoverLook>;
}

export interface OgCardInput {
  width: number;
  height: number;
  title: string;
  lede?: string;
  date?: string;
  path?: string;
  cover?: boolean;
  hasCover: boolean;
  coverData?: OgCoverData;
  accent?: boolean;
  site: SignedSiteLike;
}

export interface OgEntryLike {
  title?: string;
  description?: string;
  date?: string | Date;
  updated?: string | Date;
  path?: string;
  cover?: SiteEntry["cover"];
  coverData?: OgCoverData;
}

export function ogPathFor(path: string): string {
  const route = path.split(/[?#]/)[0] ?? "";
  const rootedRoute = route.startsWith("/") ? route : `/${route}`;
  const clean = rootedRoute.replace(/\/+$/, "");
  if (clean === "") return "/og.png";
  return `/og${clean}.png`;
}

function symbolFor(site: OgSiteLike): string {
  if (site.symbol) return site.symbol;
  const words = site.name
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const first = words[0] ?? site.name;
  if (words.length >= 2) return `${(first.at(0) ?? "S").toUpperCase()}${(words[1]?.at(0) ?? "s").toLowerCase()}`;
  if (first.length === 1) return first.toUpperCase();
  return `${(first.at(0) ?? "S").toUpperCase()}${first.at(1) ?? ""}`;
}

export function signedSiteFor(site: OgSiteLike): SignedSiteLike {
  return signedSite(
    {
      url: site.url,
      name: site.name,
      ...(site.wordmark ? { wordmark: site.wordmark } : {}),
      ...(site.maker !== undefined ? { maker: site.maker } : {}),
    },
    symbolFor(site),
  );
}

function cardDate(value: string | Date | undefined): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value.toISOString().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}T/.test(value) ? value.slice(0, 10) : value;
}

function cardPath(path: string | undefined): string {
  if (!path) return "";
  const route = path.split(/[?#]/)[0] ?? "";
  const rootedRoute = route.startsWith("/") ? route : `/${route}`;
  const clean = rootedRoute.replace(/\/+$/, "");
  return clean === "/" ? "" : clean;
}

export function ogCardFor(entry: OgEntryLike | null | undefined, site: OgSiteLike): OgCardInput {
  const cover = coverSrc(entry?.cover);
  const hasCover = (cover !== undefined && cover !== "") || entry?.coverData !== undefined;
  return {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    title: entry?.title ?? site.name,
    lede: entry?.description ?? site.description ?? site.tagline,
    date: cardDate(entry?.date ?? entry?.updated),
    path: cardPath(entry?.path),
    cover: hasCover,
    hasCover,
    coverData: entry?.coverData,
    site: signedSiteFor(site),
  };
}

export function isSignedSiteLike(site: OgSiteLike | SignedSiteLike): site is SignedSiteLike {
  return "host" in site && "symbol" in site;
}

export function renderOgPng(
  ctx: OgCtx,
  themeDark: Record<string, string>,
  site: OgSiteLike | SignedSiteLike,
  card: OgCardInput,
): Buffer {
  const signed = isSignedSiteLike(site) ? site : signedSiteFor(site);
  return signedCard(ctx, themeDark, {
    width: card.width ?? OG_WIDTH,
    height: card.height ?? OG_HEIGHT,
    site: signed,
    title: card.title,
    lede: card.lede,
    date: card.date,
    path: card.path,
    cover: card.coverData,
    accent: card.accent,
  });
}
