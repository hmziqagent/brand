import type { SocialPlatform } from "./social.ts";

export type ContactMethod = {
  name: string;
  href: string;
  value: string;
  platform?: SocialPlatform;
  copyText?: string;
  primary?: boolean;
  external?: boolean;
  openLabel?: string;
  copyLabel?: string;
};

export type ContactElsewhereLink = {
  label: string;
  href: string;
  platform?: SocialPlatform;
};

export type ContactPageData = {
  title: string;
  accent?: string;
  paragraphs: readonly string[];
  channels: readonly ContactMethod[];
  elsewhere?: readonly ContactElsewhereLink[];
  elsewhereHeading?: string;
};

export const contactPageClasses = {
  body: "flex flex-col gap-8 max-w-[46rem]",
  grid: "grid grid-cols-1 gap-4 sm:grid-cols-2",
  card: "group/channel relative isolate flex h-full min-h-[11rem] flex-col gap-2 overflow-hidden rounded-card p-6 sm:min-h-[13.5rem]",
  cardPrimary: "band-brand",
  cardDefault: "ring-1 ring-foreground/10 transition-shadow hover:ring-primary/50 motion-reduce:transition-none",
  cardTop: "mb-auto flex items-start justify-between gap-3 pb-6 sm:pb-8",
  tile: "size-11 rounded-control",
  open: "inline-flex items-center gap-1 text-sm text-muted-foreground group-hover/channel:text-foreground",
  openPrimary: "inline-flex items-center gap-1 text-sm text-foreground",
  cardBottom: "flex items-end justify-between gap-3",
  cardMeta: "flex min-w-0 flex-col gap-2",
  cardLink:
    "text-xl font-medium text-foreground no-underline after:absolute after:inset-0 group-hover/channel:underline group-hover/channel:underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
  valuePrimary: "truncate text-sm text-foreground",
  valueDefault: "truncate text-base text-muted-foreground",
  elsewhere: "pt-4",
  elsewhereList: "mt-3 flex flex-wrap gap-2",
} as const;

export const channelValueIsLtr = (value: string): boolean => /@|^https?:\/\/|^\+?[\d\s().-]{6,}$/i.test(value.trim());
