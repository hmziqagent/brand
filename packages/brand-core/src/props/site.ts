import type { CvData } from "../cv-page.ts";
import type {
  AboutEssayData,
  ContactDirectData,
  PricingBilling,
  PricingCompareData,
  PricingFaqData,
  PricingHeroData,
  PricingTier,
  SiteHeadImage,
} from "../data.ts";
import type { HeadPage, HeadTwitter } from "../head.ts";
import type { Tone } from "../tones.ts";
import type { Layout, Link, Width } from "../vocabulary.ts";
import type { NavBarProps, SiteFooterProps } from "./components.ts";

export type BigNumbersProps = {
  items: readonly (readonly [value: string, label: string])[];
};

export type BulletsProps = {
  items: string[];
};

export type CheckListProps = {
  items: string[];
};

export type CvPageLabels = {
  contact: string;
  experience: string;
  skills: string;
  projects: string;
  print: string;
  kind: string;
  stack: (org: string) => string;
};

export type CvPageProps = {
  data: CvData;
  labels?: Partial<CvPageLabels>;
};

export type HeroTitleProps = {
  size?: "default" | "compact";
};

export type OutlineCardProps = {
  href?: string;
};

export type LinkBarLabels = {
  copy: string;
};

export type LinkBarProps = {
  url: string;
  label?: string;
  labels?: Partial<LinkBarLabels>;
};

export type PricingCompareLabels = {
  onlyDifferences: string;
  plan: string;
  included: string;
  notIncluded: string;
};

export type PricingCompareProps = {
  tiers: PricingTier[];
  compare: PricingCompareData;
  mode?: number;
  href?: string;
  id?: string;
  labels?: Partial<PricingCompareLabels>;
};

export type SummaryBoxLabels = {
  label: string;
};

export type SummaryBoxProps = {
  label?: string;
  labels?: Partial<SummaryBoxLabels>;
};

export type ButtonLinkProps = {
  href: string;
};

export type ContainerProps = {
  width?: "narrow" | "default" | "wide";
  size?: "narrow" | "default" | "wide";
};

export type HeroShellProps = {
  align?: "start" | "center";
  scrim?: "reading" | "centered" | false;
  asideSize?: "half" | "wide";
};

export type HeroProps = {
  title?: string;
  accent?: string;
  lede?: string;
  rings?: string | false;
  asideSize?: "half" | "wide";
};

export type SearchBoxProps = {
  label: string;
  value?: string;
  name?: string;
};

export type TopicChipsLabels = {
  group: string;
};

export type TopicChipsProps = {
  items: readonly string[];
  value?: string;
  tone?: (item: string) => Tone | undefined;
  itemText?: (item: string) => string;
  labels?: Partial<TopicChipsLabels>;
};

export type PageIntroProps = {
  title?: string;
  accent?: string;
  lede?: string;
  note?: string;
  size?: "title" | "headline";
};

export type FaqSectionProps = {
  faq: PricingFaqData;
};

export type ContactDirectLabels = {
  cv: string;
};

export type ContactDirectProps = {
  data: ContactDirectData;
  symbol?: string | false;
  labels?: Partial<ContactDirectLabels>;
};

export type AboutEssayLabels = {
  authorOn: (name: string, platform: string) => string;
};

export type AboutEssayProps = {
  data: AboutEssayData;
  href?: string;
  workHref?: string;
  labels?: Partial<AboutEssayLabels>;
};

export type SiteHeadProps = Omit<
  HeadPage,
  "title" | "description" | "canonical" | "image" | "xImage" | "card" | "twitter"
> & {
  title?: string;
  description?: string;
  canonical?: string | false;
  url?: string;
  card?: "summary" | "summary_large_image";
  site?: string;
  icons?: boolean;
  twitter?: HeadTwitter | false;
  image?: SiteHeadImage | string | false;
  xImage?: SiteHeadImage | string | false;
  theme?: boolean;
  palette?: string;
  pathname?: string;
  base?: string;
  clientRouter?: boolean | "animate" | "swap" | "none";
};

export type ProseProps = {
  size?: "post" | "page" | "compact";
  copy?: boolean;
};

export type SectionProps = {
  width?: Width;
  band?: "brand" | "orange" | "gray";
  title?: string;
  accent?: string;
  lede?: string;
  layout?: Layout;
  more?: Link;
  rule?: boolean;
};

export type SectionBlockProps = SectionProps & {
  pad?: "section" | "none";
  id?: string | null;
};

export type BackLinkLabels = {
  back: string;
};

export type BackLinkProps = {
  href: string;
  label?: string;
  labels?: Partial<BackLinkLabels>;
};

export type PricingPageProps = {
  hero: PricingHeroData;
  billing: PricingBilling;
  example?: string;
  tiers: PricingTier[];
  compare?: PricingCompareData;
  faq?: PricingFaqData;
  href?: string;
  mode?: number;
  id?: string;
  labels?: Partial<PricingPageLabels>;
};

export type PricingPageLabels = {
  examples: string;
};

export type PricingCardProps = {
  tier: PricingTier;
  mode?: number;
  href?: string;
};

export type HeroLedeProps = Record<never, never>;

export type HeroActionsProps = Record<never, never>;

export type HeroNotesProps = Record<never, never>;

export type HeroNoteProps = Record<never, never>;

export type EmptyNoteProps = Record<never, never>;

export type StatusPanelProps = {
  title: string;
  lede?: string;
  tone?: Tone;
  as?: "h1" | "h2" | "h3";
};

export type SitePageProps = {
  title: string;
  accent?: string;
  lede?: string;
  note?: string;
  size?: "title" | "headline";
  layout?: "stack" | "split";
  back?: Link;
};

export type SiteLayoutProps = {
  head: SiteHeadProps;
  path?: string;
  rhythm?: "landing" | "page" | "flush";
  nav?: Partial<NavBarProps> | false;
  footer?: Partial<SiteFooterProps> | false;
  site?: string;
  maker?: string;
  layout?: "landing" | "page";
  mainClassName?: string;
  labels?: Partial<SiteLayoutLabels>;
};

export type SiteLayoutLabels = {
  skip: string;
};

export type BrandDevCheckProps = Record<never, never>;

export type LocaleSwitcherLabels = {
  label: string;
};

export type LocaleSwitcherProps = {
  path: string;
  locale?: string;
  locales?: readonly string[];
  baseLocale?: string;
  basePath?: string;
  labels?: Partial<LocaleSwitcherLabels>;
};

export type LocalizedHeadProps = {
  path: string;
  url?: string;
  locale?: string;
  locales?: readonly string[];
  baseLocale?: string;
  basePath?: string;
  canonical?: boolean;
};

export type LocaleSuggestLabels = {
  title: string;
  switch: string;
  stay: string;
  busy: string;
};

export type LocaleSuggestProps = {
  path: string;
  locale?: string;
  locales?: readonly string[];
  baseLocale?: string;
  basePath?: string;
  eligible?: () => boolean;
  languages?: readonly string[];
  navigate?: (href: string) => void;
  track?: (event: "shown" | "accepted" | "declined", locale: string) => void;
  labels?: Partial<LocaleSuggestLabels>;
};
