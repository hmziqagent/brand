import { resolveCredit, type Credit, type CreditInput } from "./credit.ts";
import { formatDate, type MonthStyle } from "./format.ts";
import { applyTrailingSlash, joinBase, stripBase, type TrailingSlash } from "./paths.ts";
import type { SocialPlatform } from "./social.ts";
import { deepMerge, resolveStrings, type DeepPartial, type KitStrings } from "./strings.ts";
import { toneFor, type CategoryTone } from "./tones.ts";
import type { FirebaseAnalyticsInput } from "./firebase-analytics.ts";
import type { TweaksConfig } from "./tweaks.ts";
import type {
  Author,
  ContactConfig,
  DateInput,
  FamilyEntry,
  FooterColumn,
  HeadImage,
  NavCta,
  NavItem,
  Newsletter,
  Social,
  ThemeMode,
} from "./vocabulary.ts";

export type { Credit, CreditInput, DeepPartial, FamilyEntry, KitStrings };

export type SiteId = string;

export type FamilyInput = readonly FamilyEntry[] | { title?: string; sites: readonly FamilyEntry[] };

export type SitePreset = Partial<Omit<SiteInput, "id" | "url" | "preset">>;

export type FooterVariant = "calm" | "columns" | "simple" | "minimal";

export interface SiteSoftware {
  applicationCategory?: string;
  operatingSystem?: string;
  downloadUrl?: string;
  softwareVersion?: string;
  offers?: { price: string | number; priceCurrency: string };
  image?: string;
}

export interface SiteInput {
  id: string;
  url: string;
  basePath?: string;
  trailingSlash?: TrailingSlash;
  name?: string;
  shortName?: string;
  wordmark?: string;
  maker?: string | false;
  tagline?: string;
  description?: string;
  lang?: string;
  locale?: string;
  nav?: readonly NavItem[];
  cta?: NavCta;
  github?: string;
  footer?: { variant?: FooterVariant; columns?: readonly FooterColumn[] };
  socials?: readonly Social[];
  newsletter?: Newsletter;
  author?: Author;
  family?: FamilyInput;
  strings?: DeepPartial<KitStrings>;
  credit?: CreditInput;
  preset?: SitePreset | readonly SitePreset[];
  topics?: {
    tones?: Readonly<Record<string, CategoryTone>>;
    palette?: readonly CategoryTone[];
    label?: (topic: string) => string;
    href?: (topic: string) => string;
  };
  tags?: { label?: (tag: string) => string; href?: (tag: string) => string };
  copyright?: { holder?: string; href?: string };
  signature?: string | false;
  dates?: { month?: MonthStyle };
  feeds?: { rss?: string; atom?: string; json?: string; title?: string };
  og?: { image?: HeadImage; xImage?: HeadImage };
  icons?: boolean | { dir: string };
  theme?: { default?: ThemeMode; storageKey?: string };
  firebase?: FirebaseAnalyticsInput;
  contactEmail?: string;
  contact?: ContactConfig;
  tweaks?: TweaksConfig;
  software?: SiteSoftware;
  searchUrlTemplate?: string;
  llmsFull?: boolean;
  ogFonts?: string[];
  sitemap?: string | false;
}

export interface Site {
  id: string;
  entry?: FamilyEntry;
  others: readonly FamilyEntry[];
  family: { title: string; sites: readonly FamilyEntry[] };
  strings: KitStrings;
  credit: Credit;
  name: string;
  shortName: string;
  wordmark: string;
  maker?: string;
  url: string;
  basePath: string;
  trailingSlash: TrailingSlash;
  tagline?: string;
  description?: string;
  lang: string;
  locale: string;
  nav: readonly NavItem[];
  cta?: NavCta;
  github?: string;
  footer: { variant: FooterVariant; columns: readonly FooterColumn[] };
  socials: readonly Social[];
  newsletter?: Newsletter;
  author?: Author;
  signature: string | false;
  feeds: NonNullable<SiteInput["feeds"]>;
  og: NonNullable<SiteInput["og"]>;
  icons: boolean | { dir: string };
  theme: { default: ThemeMode; storageKey: string };
  firebase: FirebaseAnalyticsInput | undefined;
  contactEmail?: string;
  contact?: ContactConfig;
  tweaks: TweaksConfig;
  software?: SiteSoftware;
  searchUrlTemplate?: string;
  llmsFull?: boolean;
  ogFonts?: string[];
  sitemap?: string | false;
  copyright: { holder: string; href?: string };
  year: number;
  legal: string;
  link(path: string): string;
  isCurrent(item: Pick<NavItem, "href" | "match">, path: string): boolean;
  isExternal(href: string): boolean;
  topicTone(topic: string): CategoryTone;
  topicLabel(topic: string): string;
  topicHref?: (topic: string) => string;
  tagLabel(tag: string): string;
  tagHref?: (tag: string) => string;
  date(input: DateInput, locale?: string): string;
  handle(platform: SocialPlatform): string | undefined;
}

const ABSOLUTE = /^[a-z][a-z\d+.-]*:/i;

function cleanPath(path: string): string {
  const bare = path.replace(/[?#].*$/, "") || "/";
  return bare.length > 1 ? bare.replace(/\/+$/, "") || "/" : bare;
}

const HANDLE_PREFIXES = new Set(["in", "company", "profile", "u", "user", "users", "c", "channel"]);

function handleFromHref(href: string): string | undefined {
  if (/^mailto:/i.test(href)) return href.replace(/^mailto:/i, "").replace(/\?.*$/, "") || undefined;
  try {
    const segments = new URL(href.startsWith("//") ? `https:${href}` : href).pathname.split("/").filter(Boolean);
    const first = segments[0] && HANDLE_PREFIXES.has(segments[0].toLowerCase()) ? segments[1] : segments[0];
    return first ? decodeURIComponent(first).replace(/^@/, "") : undefined;
  } catch {
    return undefined;
  }
}

export function mergeSite(input: SiteInput): SiteInput {
  if (!input.preset) return input;
  const presets = (Array.isArray(input.preset) ? input.preset : [input.preset]) as readonly SitePreset[];
  const own: SiteInput = { ...input };
  delete own.preset;
  const base = presets.reduce<SitePreset>((acc, p) => deepMerge(acc, p), {});
  return deepMerge(base as SiteInput, own);
}

export function familyMaterial(symbol: string, sites: readonly FamilyEntry[] = []): string | null {
  return sites.find((entry) => entry.symbol === symbol)?.material ?? null;
}

const pick = <T>(value: T | null | undefined, fallback: T): T => value ?? fallback;

function familyEntries(familyInput: SiteInput["family"]): readonly FamilyEntry[] {
  if (!familyInput) return [];
  if ("sites" in familyInput) return familyInput.sites;
  return familyInput;
}

function familyHeading(familyInput: SiteInput["family"], strings: KitStrings): string {
  const title = familyInput && "sites" in familyInput ? familyInput.title : undefined;
  return pick(title, strings.footer.family);
}

function siteHost(url: string): string | undefined {
  try {
    return new URL(url).host;
  } catch {
    return undefined;
  }
}

function topicHref(topics: NonNullable<SiteInput["topics"]>, link: (path: string) => string) {
  const href = topics.href;
  if (!href) return undefined;
  return (topic: string) => link(href(topic));
}

function tagHref(tags: NonNullable<SiteInput["tags"]>, link: (path: string) => string) {
  const href = tags.href;
  if (!href) return undefined;
  return (tag: string) => link(href(tag));
}

function contactConfig(contact: ContactConfig | undefined, link: (path: string) => string): ContactConfig | undefined {
  if (!contact) return undefined;
  return { ...contact, action: link(contact.action) };
}

function tweaksConfig(tweaks: TweaksConfig | undefined): TweaksConfig {
  return { ...pick(tweaks, { fields: [] }), fields: pick(tweaks?.fields, []) };
}

function socialHandle(socials: readonly Social[], platform: SocialPlatform): string | undefined {
  const social = socials.find((item) => item.platform === platform);
  if (!social) return undefined;
  return social.handle?.replace(/^@/, "") ?? handleFromHref(social.href);
}

export function defineSite(siteInput: SiteInput): Site {
  const input = mergeSite(siteInput);
  const id = input.id;
  const familyInput = input.family;
  const familySites = familyEntries(familyInput);
  const strings = resolveStrings(input.strings);
  const familyTitle = familyHeading(familyInput, strings);
  const entry: FamilyEntry | undefined = familySites.find((e) => e.id === id);
  const others: readonly FamilyEntry[] = familySites.filter((e) => e.id !== id);
  const url = input.url.replace(/\/+$/, "");
  const basePathText = input.basePath?.trim();
  const basePath = basePathText !== undefined && basePathText !== "" ? basePathText : "/";
  const trailingSlash = pick(input.trailingSlash, "ignore");
  const name = pick(pick(input.name, entry?.name), id);
  const wordmark = pick(input.wordmark, id);
  const maker = input.maker === false ? undefined : pick(input.maker, entry?.maker);
  const year = new Date().getUTCFullYear();
  const holder = pick(input.copyright?.holder, name);
  const monthStyle = pick(input.dates?.month, "short");
  const topics = pick(input.topics, {});
  const tags = pick(input.tags, {});
  const socials = pick(input.socials, []);
  const host = siteHost(url);
  const link = (path: string) => applyTrailingSlash(joinBase(basePath, path), trailingSlash);

  const isExternal = (href: string): boolean => {
    const h = href.trim();
    if (/^mailto:/i.test(h)) return false;
    if (!ABSOLUTE.test(h) && !h.startsWith("//")) return false;
    try {
      const target = new URL(h.startsWith("//") ? `https:${h}` : h);
      if (target.protocol !== "http:" && target.protocol !== "https:") return false;
      return target.host !== host;
    } catch {
      return false;
    }
  };

  const topicTone = (topic: string): CategoryTone => {
    const tones = topics.tones;
    if (tones) {
      if (tones[topic]) return tones[topic];
      const key = Object.keys(tones).find((k) => k.toLowerCase() === topic.toLowerCase());
      if (key && tones[key]) return tones[key];
    }
    return toneFor(topic, topics.palette);
  };

  return {
    id,
    entry,
    others,
    family: { title: familyTitle, sites: familySites },
    strings,
    credit: resolveCredit(input.credit),
    name,
    shortName: pick(input.shortName, name),
    wordmark,
    maker,
    url,
    basePath,
    trailingSlash,
    tagline: input.tagline,
    description: pick(input.description, input.tagline),
    lang: pick(input.lang, "en"),
    locale: pick(input.locale, "en_US"),
    nav: pick(input.nav, []),
    cta: input.cta,
    github: input.github,
    footer: { variant: pick(input.footer?.variant, "columns"), columns: pick(input.footer?.columns, []) },
    socials,
    newsletter: input.newsletter,
    author: input.author,
    signature: pick(input.signature, false),
    feeds: pick(input.feeds, {}),
    og: pick(input.og, {}),
    icons: pick(input.icons, Boolean(entry)),
    theme: { default: pick(input.theme?.default, "dark"), storageKey: pick(input.theme?.storageKey, "theme") },
    firebase: input.firebase,
    contactEmail: input.contactEmail,
    contact: contactConfig(input.contact, link),
    tweaks: tweaksConfig(input.tweaks),
    software: input.software,
    searchUrlTemplate: input.searchUrlTemplate,
    llmsFull: input.llmsFull,
    ogFonts: input.ogFonts,
    sitemap: input.sitemap,
    copyright: { holder, href: input.copyright?.href },
    year,
    legal: `© ${year} ${holder}.`,
    link,
    isCurrent: (item, path) => isCurrent(item, path, basePath),
    isExternal,
    topicTone,
    topicLabel: (topic) => topics.label?.(topic) ?? topic,
    topicHref: topicHref(topics, link),
    tagLabel: (tag) => tags.label?.(tag) ?? tag,
    tagHref: tagHref(tags, link),
    date: (value, locale) => formatDate(value, { month: monthStyle, locale }),
    handle: (platform) => socialHandle(socials, platform),
  };
}

export function isCurrent(item: Pick<NavItem, "href" | "match">, path: string, basePath = "/"): boolean {
  const here = cleanPath(stripBase(basePath, cleanPath(path)));
  const candidates = [item.href, ...(item.match ?? [])].filter(
    (c): c is string => typeof c === "string" && c.startsWith("/") && !c.startsWith("//"),
  );
  return candidates.some((c) => {
    const target = cleanPath(c);
    if (target === "/") return here === "/";
    return here === target || here.startsWith(`${target}/`);
  });
}
