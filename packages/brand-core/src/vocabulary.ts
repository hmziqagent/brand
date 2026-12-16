import type { LineArtKind } from "./motion/line-art.ts";
import type { SocialPlatform } from "./social.ts";
import type { CategoryTone, Tone } from "./tones.ts";
import type { ThemeMode } from "./theme.ts";
import type { HeadImage } from "./head.ts";

export type { CategoryTone, HeadImage, LineArtKind, SocialPlatform, ThemeMode, Tone };

export type DateInput = Date | string;

export type ImageMeta = { src: string; width: number; height: number; format?: string };

export type Picture = { src: string | ImageMeta; alt: string; width?: number; height?: number; lineArt?: boolean };

export type Link = { label: string; href: string; external?: boolean };

export type FooterLink = Link & { tag?: string };

export type FooterColumn = { title: string; links: readonly FooterLink[] };

export type NavChild = Link & { description?: string; icon?: unknown };

export type NavItem = {
  label: string;
  href?: string;
  match?: readonly string[];
  children?: readonly NavChild[];
  current?: boolean;
};

export type Placement = "both" | "desktop" | "phone";

export type NavCta = Link & { on?: Placement };

export type Social = { platform: SocialPlatform; href: string; label?: string; handle?: string; footer?: boolean };

export type Author = { name: string; href?: string; symbol?: string; avatar?: Picture; socials?: readonly Social[] };

export type Newsletter = {
  action: string;
  method?: "post" | "get";
  mode?: "json" | "form";
  page?: string;
  note?: string;
  rss?: string;
  rename?: Readonly<Record<string, string>>;
  retryAfter?: number;
};

export type TurnstileOptions = {
  sitekey: string;
  action?: string;
  cData?: string;
  size?: "normal" | "flexible" | "compact";
  appearance?: "always" | "execute" | "interaction-only";
  language?: string;
  responseFieldName?: string;
};

export type ContactConfig = {
  action: string;
  method?: "post" | "get";
  mode?: "json" | "form";
  rename?: Readonly<Record<string, string>>;
  retryAfter?: number;
  honeypot?: string | boolean;
  turnstile?: false | TurnstileOptions;
};

export type Width = "narrow" | "wide";

export type Layout = "stack" | "split" | "center";

export type Side = "start" | "end";

export type HeadingLevel = "h1" | "h2" | "h3" | "p";

export type PostItem = {
  title: string;
  summary?: string;
  date: DateInput;
  updated?: DateInput;
  readingTime?: string;
  minutes?: number;
  topic?: string;
  tone?: Tone;
  href?: string;
  cover?: Picture;
  art?: LineArtKind;
  tags?: readonly string[];
  number?: number;
};

export type TopicShelf = { topic: string; count: number; minutes?: number; latest?: string; tone?: Tone };

export type TocItem = { id: string; label: string; depth?: 2 | 3 };

export type Channel<Icon = unknown> = {
  name: string;
  summary?: string;
  note?: string;
  href: string;
  platform?: SocialPlatform;
  icon?: Icon;
  handle?: string;
  copyText?: string;
  oxide?: boolean;
};

export interface FamilyEntry {
  readonly id: string;
  readonly name: string;
  readonly symbol: string;
  readonly href: string;
  readonly note: string;
  readonly material: string | null;
  readonly maker?: string;
}
