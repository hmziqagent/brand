import {
  siBluesky,
  siDevdotto,
  siDiscord,
  siFacebook,
  siGithub,
  siInstagram,
  siMastodon,
  siMedium,
  siNpm,
  siReddit,
  siSubstack,
  siTelegram,
  siThreads,
  siTiktok,
  siTwitch,
  siX,
  siYcombinator,
  siYoutube,
} from "simple-icons";
import type { Tone } from "./tones.ts";

export type SocialPlatform =
  | "x"
  | "github"
  | "linkedin"
  | "bluesky"
  | "mastodon"
  | "threads"
  | "tiktok"
  | "youtube"
  | "twitch"
  | "instagram"
  | "discord"
  | "telegram"
  | "reddit"
  | "facebook"
  | "hackernews"
  | "npm"
  | "devto"
  | "substack"
  | "medium"
  | "rss"
  | "mail"
  | "link";

export type LineIcon = "mail" | "rss" | "link";

export type SocialGlyph =
  | { kind: "logo"; path: string; size: "size-glyph" }
  | { kind: "line"; icon: LineIcon; size: "size-4" }
  | { kind: "name"; text: string };

export type ShareInput = { url: string; title: string; via?: string };

export type SocialPlatformInfo = {
  label: string;
  glyph: SocialGlyph;
  hosts: readonly string[];
  aliases: readonly string[];
  tone?: Tone;
  share?: (input: ShareInput) => string;
};

const linkedinPath =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const logo = (path: string): SocialGlyph => ({ kind: "logo", path, size: "size-glyph" });
const line = (icon: LineIcon): SocialGlyph => ({ kind: "line", icon, size: "size-4" });
const e = encodeURIComponent;

export const socialPlatforms: Readonly<Record<SocialPlatform, SocialPlatformInfo>> = {
  x: {
    label: "X",
    glyph: logo(siX.path),
    hosts: ["x.com", "twitter.com"],
    aliases: ["twitter", "x (twitter)", "x.com"],
    share: ({ url, title, via }) => {
      const handle = via?.trim().replace(/^@/, "");
      return `https://x.com/intent/tweet?text=${e(title)}&url=${e(url)}${handle ? `&via=${e(handle)}` : ""}`;
    },
  },
  github: { label: "GitHub", glyph: logo(siGithub.path), hosts: ["github.com"], aliases: ["gh"] },
  linkedin: {
    label: "LinkedIn",
    glyph: logo(linkedinPath),
    hosts: ["linkedin.com", "lnkd.in"],
    aliases: [],
    tone: "blue",
    share: ({ url }) => `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,
  },
  bluesky: {
    label: "Bluesky",
    glyph: logo(siBluesky.path),
    hosts: ["bsky.app"],
    aliases: ["bsky"],
    tone: "blue",
    share: ({ url, title }) => `https://bsky.app/intent/compose?text=${e(`${title} ${url}`)}`,
  },
  mastodon: {
    label: "Mastodon",
    glyph: logo(siMastodon.path),
    hosts: ["mastodon.social", "mastodon.online", "fosstodon.org", "hachyderm.io"],
    aliases: [],
  },
  threads: { label: "Threads", glyph: logo(siThreads.path), hosts: ["threads.net", "threads.com"], aliases: [] },
  youtube: { label: "YouTube", glyph: logo(siYoutube.path), hosts: ["youtube.com", "youtu.be"], aliases: ["yt"] },
  twitch: { label: "Twitch", glyph: logo(siTwitch.path), hosts: ["twitch.tv"], aliases: [] },
  instagram: { label: "Instagram", glyph: logo(siInstagram.path), hosts: ["instagram.com"], aliases: ["ig", "insta"] },
  discord: { label: "Discord", glyph: logo(siDiscord.path), hosts: ["discord.com", "discord.gg"], aliases: [] },
  telegram: {
    label: "Telegram",
    glyph: logo(siTelegram.path),
    hosts: ["t.me", "telegram.me", "telegram.org"],
    aliases: ["tg"],
    tone: "teal",
    share: ({ url, title }) => `https://t.me/share/url?url=${e(url)}&text=${e(title)}`,
  },
  reddit: {
    label: "Reddit",
    glyph: logo(siReddit.path),
    hosts: ["reddit.com", "redd.it"],
    aliases: [],
    tone: "red",
    share: ({ url, title }) => `https://www.reddit.com/submit?url=${e(url)}&title=${e(title)}`,
  },
  facebook: {
    label: "Facebook",
    glyph: logo(siFacebook.path),
    hosts: ["facebook.com", "fb.com"],
    aliases: ["fb"],
    tone: "blue",
    share: ({ url }) => `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
  },
  tiktok: {
    label: "TikTok",
    glyph: logo(siTiktok.path),
    hosts: ["tiktok.com"],
    aliases: ["tik tok"],
  },
  hackernews: {
    label: "Hacker News",
    glyph: logo(siYcombinator.path),
    hosts: ["news.ycombinator.com"],
    aliases: ["hn", "ycombinator", "y combinator"],
    tone: "orange",
    share: ({ url, title }) => `https://news.ycombinator.com/submitlink?u=${e(url)}&t=${e(title)}`,
  },
  npm: { label: "npm", glyph: logo(siNpm.path), hosts: ["npmjs.com", "npm.im"], aliases: [] },
  devto: { label: "DEV", glyph: logo(siDevdotto.path), hosts: ["dev.to"], aliases: ["dev", "dev.to"] },
  substack: { label: "Substack", glyph: logo(siSubstack.path), hosts: ["substack.com"], aliases: [] },
  medium: { label: "Medium", glyph: logo(siMedium.path), hosts: ["medium.com"], aliases: [] },
  rss: { label: "RSS", glyph: line("rss"), hosts: [], aliases: ["feed", "atom", "rss feed", "json feed"] },
  mail: {
    label: "Email",
    glyph: line("mail"),
    hosts: [],
    aliases: ["email", "e-mail", "mailto"],
    share: ({ url, title }) => `mailto:?subject=${e(title)}&body=${e(url)}`,
  },
  link: { label: "Website", glyph: line("link"), hosts: [], aliases: ["website", "site", "web", "homepage", "url"] },
};

export type SharePlatform = "x" | "linkedin" | "bluesky" | "telegram" | "reddit" | "facebook" | "hackernews" | "mail";

export const shareOrder: readonly SharePlatform[] = ["x", "linkedin", "hackernews", "reddit", "facebook", "telegram"];

const platformIds = Object.keys(socialPlatforms) as SocialPlatform[];

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const byName = new Map<string, SocialPlatform>();
for (const id of platformIds) {
  const info = socialPlatforms[id];
  for (const name of [id, info.label, ...info.aliases]) if (!byName.has(squash(name))) byName.set(squash(name), id);
}

const FEED_PATH = /(?:^|\/)(?:rss|atom|feed)(?:\.xml|\.json)?\/?$|\.(?:rss|atom)$|\/feed\.(?:xml|json)$/i;

function platformOfUrl(raw: string): SocialPlatform | undefined {
  let url: URL;
  try {
    url = new URL(raw.startsWith("//") ? `https:${raw}` : /^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return undefined;
  }
  if (url.protocol === "mailto:") return "mail";
  if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
  const host = url.hostname.toLowerCase().replace(/^(?:www|m|mobile)\./, "");
  for (const id of platformIds) {
    if (socialPlatforms[id].hosts.some((h) => host === h || host.endsWith(`.${h}`))) return id;
  }
  if (/(?:^|\.)mastodon\./.test(host)) return "mastodon";
  if (FEED_PATH.test(url.pathname)) return "rss";
  return undefined;
}

export function platformOf(nameOrHref: string): SocialPlatform | undefined {
  const s = nameOrHref.trim();
  if (!s) return undefined;
  if (/^mailto:/i.test(s)) return "mail";
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(s) || s.startsWith("//")) return platformOfUrl(s);
  const named = byName.get(squash(s));
  if (named) return named;
  if (!/\s/.test(s) && /^[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/.test(s)) return platformOfUrl(s);
  return undefined;
}

export const socialIcon = (platform: SocialPlatform): SocialGlyph => socialPlatforms[platform].glyph;

export const socialLabel = (platform: SocialPlatform): string => socialPlatforms[platform].label;

export const canShare = (platform: SocialPlatform): platform is SharePlatform =>
  Boolean(socialPlatforms[platform].share);

export function shareHref(platform: SharePlatform, input: ShareInput): string;
export function shareHref(platform: SocialPlatform, input: ShareInput): string | undefined;
export function shareHref(platform: SocialPlatform, input: ShareInput): string | undefined {
  return socialPlatforms[platform].share?.(input);
}
