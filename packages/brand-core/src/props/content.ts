import type { AboutPageData } from "../about-page.ts";
import type { ChangeRelease, ChangeSpots } from "../changelog.ts";
import type { ContactPageData } from "../contact-page.ts";
import type { ChangeKind, ChannelData, InstallCommand, PostSection, ReleasePictureInfo, TopicTone } from "../data.ts";
import type { DocsBlock, DocsMenuGroup, DocsSiteData } from "../docs-reference.ts";
import type { FaqDocumentData } from "../faq-document.ts";
import type { FaqPageData } from "../faq-search.ts";
import type { LegalDoc, LegalDocument } from "../legal-page.ts";
import type { LineArtKind } from "../motion/line-art.ts";
import type { NotFoundPageData } from "../not-found-page.ts";
import type { RichBlock } from "../rich-blocks.ts";
import type { SocialPlatform } from "../social.ts";
import type { Tone } from "../tones.ts";
import type { Author, DateInput, HeadingLevel, Link, Picture, PostItem, TocItem, TopicShelf } from "../vocabulary.ts";
import type { NewsletterBandProps } from "./sections.ts";

export type BylineProps = {
  author?: Author;
  label?: string;
  socials?: boolean;
  name?: string;
  symbol?: string;
  links?: readonly { label: string; href: string }[];
};

export type DocsBlocksProps = {
  blocks: DocsBlock[];
  prefix: string;
  html: (s: string) => string;
  codeClass?: string;
};

export type DocsPagerProps = {
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
};

export type DocsReferenceProps = {
  site: DocsSiteData;
  here?: string;
  prefix?: string;
  offset?: number;
};

export type DocsTitleProps = {
  title: string;
  lede?: string;
  trail?: string[];
  seed?: string;
  thin?: boolean;
};

export type FaqPageProps = {
  data: FaqPageData;
};

export type LegalPageProps = {
  docs: LegalDoc[];
};

export type MagazineIndexProps = {
  lead?: string;
  topics: readonly string[];
  title: string;
  accent?: string;
  lede?: string;
};

export type PullQuoteProps = {
  variant?: "margin" | "left" | "ring" | "signed" | "tldr" | "oxide";
  repeated?: boolean;
  sign?: string;
};

export type ReleaseHeadProps = {
  level?: 2 | 3;
  longDate?: boolean;
};

export type ReleasePictureProps = {
  tag: string;
  caption: string;
  drawing?: boolean;
};

export type RichBlocksProps = {
  blocks: readonly RichBlock[];
};

export type LegalSectionProps = {
  n: number;
  title: string;
  prefix?: string;
  headingId?: string;
};

export type DocsNavProps = {
  menu: DocsMenuGroup[];
  current: string;
  go: (key: string) => string;
  query?: string;
};

export type DocsSearchProps = {
  label?: string;
};

export type NotFoundPageProps = {
  data: NotFoundPageData;
  art?: "dots" | "rings" | false;
  seed?: string;
};

export type PastReleasesProps = {
  release: ChangeRelease;
  fold?: boolean;
  level?: 2 | 3;
  longDate?: boolean;
  spots?: ChangeSpots;
  full?: ChangeRelease;
};

export type PostCardProps = {
  post: PostItem;
  featured?: boolean;
  as?: HeadingLevel;
  more?: string;
  tone?: TopicTone;
};

export type PostContentsProps = {
  items: readonly TocItem[];
  variant?: "inline" | "float" | "left" | "right" | "rail";
  label?: string;
  numbered?: boolean;
  side?: "left" | "right";
  progress?: string;
};

export type PostMetaProps = {
  post: PostItem;
  topicHref?: (topic: string) => string;
  link?: boolean;
  tone?: TopicTone;
};

export type ReleaseNotesProps = {
  release: ChangeRelease;
  variant?: "grouped" | "tagged" | "columns" | "tabs" | "summary";
  spots?: ChangeSpots;
  full?: ChangeRelease;
};

export type ReleaseTimelineProps = {
  releases: ChangeRelease[];
  skip?: number;
  rail?: boolean;
  latest?: string;
};

export type ReleaseDeskProps = {
  releases: ChangeRelease[];
  title: string;
  accent?: string;
  lede: string;
  preset?: string;
  windowTitle: string;
  numbers?: [string, string][];
  filters?: boolean;
  open?: number;
  spots?: ChangeSpots;
  links?: Link[];
  search?: string;
  latest?: boolean;
};

export type ReleaseFiltersProps = {
  releases: ChangeRelease[];
  kind?: string;
  query?: string;
  folds?: number;
  open?: boolean;
  search?: string;
};

export type KindTagProps = {
  kind: ChangeKind;
  count?: number;
  tone?: Tone;
};

export type ContactChannelsProps = {
  note?: string;
  variant?: "list" | "cards";
  cols?: 2 | 3 | 4;
  channels: ChannelData[];
};

export type PostHeaderProps = {
  title: string;
  lede?: string;
  date: DateInput;
  updated?: DateInput;
  readingTime?: string;
  minutes?: number;
  topic?: string;
  tone?: Tone | ((topic: string) => Tone | undefined);
  topicHref?: (topic: string) => string;
  author?: Author | false;
  tags?: readonly { label: string; href?: string }[];
  cover?: Picture;
  art?: LineArtKind;
  width?: "narrow" | "wide";
  align?: "rail" | "start";
  coverMode?: "frame" | "band";
  summary?: string;
  layout?: "narrow" | "wide";
  back?: { label: string; href: string };
};

export type PostArticleProps = {
  post: PostItem;
  url: string;
  toc?: readonly TocItem[];
  author?: Author | false;
  tagHref?: (tag: string) => string;
  contents?: "inline" | "float";
  share?: boolean;
  back?: Link;
  header?: { width?: "narrow" | "wide"; align?: "rail" | "start"; coverMode?: "frame" | "band" };
  newsletter?: boolean | NewsletterBandProps;
  related?: readonly PostItem[];
  relatedTitle?: string;
  tone?: (topic: string) => Tone | undefined;
  intro?: string;
  tldr?: string;
  sections?: readonly PostSection[];
  quote?: { text: string; section: string; after: number };
};

export type PostListProps = {
  posts: readonly PostItem[];
  variant?: "cards" | "list" | "archive" | "rows" | "pictures";
  empty?: string;
  lead?: boolean;
  leadAs?: HeadingLevel;
  columns?: 2 | 3;
  as?: HeadingLevel;
  promote?: boolean;
  tone?: TopicTone;
  pictureClass?: string;
};

export type BlogIndexProps = {
  posts: readonly PostItem[];
  topics: readonly string[];
  title?: string;
  lede?: string;
  search?: string;
  tone?: TopicTone;
};

export type ShareBarProps = {
  url: string;
  title: string;
  variant?: "bar" | "tiles" | "rings" | "sentence";
  via?: string;
  label?: string;
  more?: string;
  hover?: "text" | "brand";
  networks?: readonly SocialPlatform[];
};

export type TopicCardsProps = {
  items: readonly TopicShelf[];
  href?: (topic: string) => string;
  size?: "md" | "sm";
  value?: string;
  all?: string;
  tone?: TopicTone;
};

export type ReleaseTimelinePageProps = {
  releases: ChangeRelease[];
  title?: string;
  accent?: string;
  lede?: string;
  numbers?: [string, string][];
  filters?: boolean;
  open?: number;
  spots?: ChangeSpots;
  pictures?: Record<string, ReleasePictureInfo>;
  links?: Link[];
  search?: string;
  latest?: boolean;
  bare?: boolean;
};

export type LegalDocumentProps = {
  doc: LegalDocument;
  lede?: string;
  note?: string;
};

export type ContactPageProps = {
  data: ContactPageData;
};

export type AboutPageProps = {
  data: AboutPageData;
};

export type FaqDocumentProps = {
  data: FaqDocumentData;
};

export type ChecksProps = {
  items: string[];
};

export type InstallBlockProps = {
  commands: readonly InstallCommand[];
  items: string[];
};
