import type { AboutPageData } from "../about-page.ts";
import type { ChangeRelease, ChangeSpots } from "../changelog.ts";
import type { ContactPageData } from "../contact-page.ts";
import type {
  ChangeKind,
  ChannelData,
  InstallCommand,
  InstallStep,
  PostSection,
  ProjectRow,
  ProviderPageData,
  ReleaseChannel,
  ReleaseInstaller,
  ReleasePictureInfo,
  TopicTone,
} from "../data.ts";
import type {
  DocsBlock,
  DocsMenuGroup,
  DocsPageData,
  DocsSiteData,
  DocsTrailCrumb,
  DocsVersion,
} from "../docs-reference.ts";
import type { FaqDocumentData } from "../faq-document.ts";
import type { FaqPageData } from "../faq-search.ts";
import type { LegalDoc, LegalDocument } from "../legal-page.ts";
import type { LineArtKind } from "../motion/line-art.ts";
import type { NotFoundPageData } from "../not-found-page.ts";
import type { RichBlock } from "../rich-blocks.ts";
import type { SocialPlatform } from "../social.ts";
import type { Tone } from "../tones.ts";
import type { Author, DateInput, HeadingLevel, Link, Picture, PostItem, TocItem, TopicShelf } from "../vocabulary.ts";
import type { ProjectCardLabels, ProviderCardLabels } from "./components.ts";
import type { NewsletterBandProps } from "./sections.ts";

export type BylineLabels = {
  writtenBy: string;
  authorOn: (name: string, platform: string) => string;
};

export type BylineProps = {
  author?: Author;
  label?: string;
  socials?: boolean;
  name?: string;
  symbol?: string;
  links?: readonly { label: string; href: string }[];
  labels?: Partial<BylineLabels>;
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
  labels?: Partial<DocsPagerLabels>;
};

export type DocsPagerLabels = {
  label: string;
  previous: string;
  next: string;
};

export type DocsReferenceProps = {
  site: DocsSiteData;
  here?: string;
  prefix?: string;
  offset?: number;
  labels?: Partial<DocsReferenceLabels>;
};

export type DocsReferenceLabels = {
  pages: string;
  menu: string;
  edit: string;
  github: (product: string) => string;
  updated: (date: string) => string;
  contents: string;
  nav?: Partial<DocsNavLabels>;
  search?: Partial<DocsSearchLabels>;
  pager?: Partial<DocsPagerLabels>;
};

export type DocsTitleProps = {
  title: string;
  lede?: string;
  trail?: readonly (string | DocsTrailCrumb)[];
  seed?: string;
  thin?: boolean;
};

export type FaqPageProps = {
  data: FaqPageData;
  labels?: Partial<FaqPageLabels>;
};

export type FaqPageLabels = {
  search: string;
  topics: string;
  reviewed: string;
  empty: string;
  emptyEnd: string;
  summary: string;
  shownOf: (shown: string) => string;
};

export type LegalPageProps = {
  docs: LegalDoc[];
  labels?: Partial<LegalPageLabels>;
};

export type LegalPageLabels = {
  documents: string;
};

export type MagazineIndexLabels = {
  all: string;
  latest: string;
  empty: (topic: string) => string;
  read: string;
  furtherBack: string;
  furtherBackHint: string;
  shelf: string;
  shelfLede: string;
};

export type MagazineIndexProps = {
  lead?: string;
  topics: readonly string[];
  title: string;
  accent?: string;
  lede?: string;
  labels?: Partial<MagazineIndexLabels>;
};

export type PullQuoteLabels = {
  source: string;
};

export type PullQuoteProps = {
  variant?: "margin" | "left" | "ring" | "signed" | "tldr" | "oxide";
  repeated?: boolean;
  sign?: string;
  labels?: Partial<PullQuoteLabels>;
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
  labels?: Partial<DocsNavLabels>;
};

export type DocsNavLabels = {
  label: string;
  noMatch: (query: string) => string;
};

export type DocsSearchItem = {
  title: string;
  href: string;
  slug: string;
  locale: string;
  group: string | null;
  lede?: string;
  badge?: string;
};

export type DocsSearchProps = {
  items?: readonly DocsSearchItem[];
  label?: string;
  placeholder?: string;
  hotkey?: boolean;
  slash?: boolean;
  indexUrl?: string;
  locale?: string;
  value?: string;
  labels?: Partial<DocsSearchLabels>;
  onsearch?: (detail: { query: string; locale: string; results: number }) => void;
};

export type DocsSearchLabels = {
  search: string;
  placeholder: string;
  loading: string;
  nothingMatches: (query: string) => string;
  open: string;
  close: string;
};

export type NotFoundPageLabels = {
  next: string;
};

export type NotFoundPageProps = {
  data: NotFoundPageData;
  art?: "dots" | "rings" | false;
  seed?: string;
  labels?: Partial<NotFoundPageLabels>;
};

export type PastReleasesProps = {
  release: ChangeRelease;
  fold?: boolean;
  level?: 2 | 3;
  longDate?: boolean;
  spots?: ChangeSpots;
  full?: ChangeRelease;
};

export type PostCardLabels = {
  read: string;
};

export type PostCardProps = {
  post: PostItem;
  featured?: boolean;
  as?: HeadingLevel;
  more?: string;
  tone?: TopicTone;
  labels?: Partial<PostCardLabels>;
};

export type PostContentsLabels = {
  contents: string;
};

export type PostContentsProps = {
  items: readonly TocItem[];
  variant?: "inline" | "float" | "left" | "right" | "rail";
  label?: string;
  numbered?: boolean;
  side?: "left" | "right";
  progress?: string;
  labels?: Partial<PostContentsLabels>;
};

export type PostMetaLabels = {
  updated: string;
  minutes?: (count: number) => string;
};

export type PostMetaProps = {
  post: PostItem;
  topicHref?: (topic: string) => string;
  link?: boolean;
  tone?: TopicTone;
  labels?: Partial<PostMetaLabels>;
};

export type ReleaseNotesProps = {
  release: ChangeRelease;
  variant?: "grouped" | "tagged" | "columns" | "tabs" | "summary";
  spots?: ChangeSpots;
  full?: ChangeRelease;
  labels?: Partial<ReleaseNotesLabels>;
};

export type ReleaseNotesLabels = {
  kinds: string;
  hide: string;
  showAll: (count: number) => string;
};

export type RailNavItem = TocItem & {
  href?: string;
  external?: boolean;
  itemAttrs?: Record<string, string>;
  linkAttrs?: Record<string, string>;
};

export type RailNavProps = {
  items: readonly RailNavItem[];
  current?: string;
  numbered?: boolean;
  kind?: "location" | "page";
  "data-slot"?: string;
};

export type TimelineProps<T = unknown> = {
  items: readonly T[];
  variant?: "rail" | "stack" | "axis";
  current?: (item: T, index: number) => boolean;
  "data-slot"?: string;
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
  lede?: string;
  preset?: string;
  windowTitle: string;
  numbers?: [string, string][];
  filters?: boolean;
  open?: number;
  spots?: ChangeSpots;
  links?: Link[];
  search?: string;
  latest?: boolean;
  labels?: Partial<ReleaseDeskLabels>;
};

export type ReleaseDeskLabels = {
  latest: string;
  empty: string;
  in: (kind: string) => string;
};

export type ReleaseFiltersProps = {
  releases: ChangeRelease[];
  kind?: string;
  query?: string;
  folds?: number;
  open?: boolean;
  search?: string;
  labels?: Partial<ReleaseFiltersLabels>;
};

export type ReleaseFiltersLabels = {
  search: string;
  openOlder: (count: number) => string;
  fold: string;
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
  labels?: Partial<ContactChannelsLabels>;
};

export type ContactChannelsLabels = {
  open: string;
  copy: string;
  opensNewTab: string;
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

export type PostArticleLabels = {
  related: string;
  tldr: string;
};

export type PostArticleProps = {
  post: PostItem;
  url: string;
  toc?: readonly TocItem[];
  author?: Author | false;
  tagHref?: (tag: string) => string;
  topicHref?: (topic: string) => string;
  contents?: "inline" | "float";
  share?: boolean | Partial<Omit<ShareBarProps, "url" | "title">>;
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
  cta?: { title: string; line?: string; href?: string; label?: string };
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
  pagerLabels?: Partial<DocsPagerLabels>;
  labels?: Partial<PostArticleLabels>;
};

export type PostListLabels = {
  empty: string;
  read: string;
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
  labels?: Partial<PostListLabels>;
};

export type BlogIndexLabels = {
  all: string;
  search: string;
};

export type BlogIndexProps = {
  posts: readonly PostItem[];
  topics: readonly string[];
  title?: string;
  lede?: string;
  search?: string;
  tone?: TopicTone;
  labels?: Partial<BlogIndexLabels>;
};

export type ShareBarLabels = {
  label: string;
  more: string;
  copy: string;
  on: (name: string) => string;
  sentence: string;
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
  labels?: Partial<ShareBarLabels>;
};

export type TopicCardsLabels = {
  all: string;
  showing: (count: number) => string;
  posts: (count: number) => string;
  minutes: (minutes: number) => string;
  latest: (title: string) => string;
};

export type TopicCardsProps = {
  items: readonly TopicShelf[];
  href?: (topic: string) => string;
  size?: "md" | "sm";
  value?: string;
  all?: string;
  tone?: TopicTone;
  labels?: Partial<TopicCardsLabels>;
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
  labels?: Partial<ReleaseTimelinePageLabels>;
};

export type ReleaseTimelinePageLabels = {
  latest: string;
  empty: string;
  in: (kind: string) => string;
};

export type LegalDocumentProps = {
  doc: LegalDocument;
  lede?: string;
  note?: string;
  labels?: Partial<LegalDocumentLabels>;
};

export type LegalDocumentLabels = {
  updated: string;
  contents: string;
  summary: string;
  questions: string;
  history: string;
};

export type ChannelCardLabels = {
  open: string;
  copy: string;
  opensNewTab: string;
};

export type ChannelCardProps = {
  href: string;
  label: string;
  value?: string;
  summary?: string;
  external?: boolean;
  primary?: boolean;
  copy?: boolean;
  copyText?: string;
  openLabel?: string;
  copyLabel?: string;
  variant?: "card" | "row";
  labels?: Partial<ChannelCardLabels>;
};

export type CtaPanelProps = {
  title: string;
  line?: string;
};

export type PagerLinkLabels = {
  previous: string;
  next: string;
};

export type PagerLinkProps = {
  href: string;
  kind: "prev" | "next";
  label?: string;
  labels?: Partial<PagerLinkLabels>;
};

export type NumberedHeadingProps = {
  number?: number;
};

export type ContactPageProps = {
  data: ContactPageData;
  labels?: Partial<ContactPageLabels>;
};

export type ContactPageLabels = {
  open: string;
  copy: string;
  opensNewTab: string;
  elsewhere: string;
};

export type AboutPageProps = {
  lede?: string;
  note?: string;
  back?: { label: string; href: string };
  data: AboutPageData;
};

export type FaqDocumentProps = {
  open?: boolean | readonly string[];
  data: FaqDocumentData;
};

export type ChecksProps = {
  items: string[];
};

export type InstallBlockLabels = {
  packageManager: string;
};

export type InstallBlockProps = {
  commands: readonly InstallCommand[];
  items: string[];
  version?: string;
  docs?: Link;
  labels?: Partial<InstallBlockLabels>;
  oncopy?: (detail: { command: string; manager: string }) => void;
};

export type DocsLayoutLabels = {
  nav: string;
  pages: string;
  menu: string;
  edit: string;
  github: (product: string) => string;
  updated: (date: string) => string;
  reviewed: (date: string) => string;
  contents: string;
  version: string;
  copyHeadingLink: string;
  pager?: Partial<DocsPagerLabels>;
  search?: Partial<DocsSearchLabels>;
  sidebar?: Partial<DocsSidebarLabels>;
};

export type DocsLayoutProps = {
  site: DocsSiteData;
  page: DocsPageData;
  locale?: string;
  toc?: readonly TocItem[];
  trail?: DocsTrailCrumb[];
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
  homeHref?: string;
  versions?: DocsVersion[];
  searchIndexUrl?: string;
  chrome?: boolean;
  path?: string;
  labels?: Partial<DocsLayoutLabels>;
};

export type DocsSidebarLabels = {
  label: string;
  toggle: string;
  expandGroup: (name: string) => string;
  collapseGroup: (name: string) => string;
  external: string;
};

export type DocsSidebarProps = {
  menu: DocsMenuGroup[];
  currentSlug: string;
  hrefForSlug: (slug: string) => string;
  homeHref?: string;
  versions?: DocsVersion[];
  persistenceKey?: string;
  labels?: Partial<DocsSidebarLabels>;
};

export type DownloadPageLabels = {
  stable: string;
  latest: string;
  download: string;
  assetsLabel: string;
  size: string;
  otherPlatforms: string;
  allVersions: string;
};

export type DownloadPageProps = {
  title: string;
  accent?: string;
  lede?: string;
  channels: ReleaseChannel[];
  detected?: ReleaseInstaller;
  labels?: Partial<DownloadPageLabels>;
};

export type InstallPageLabels = {
  version: (version: string) => string;
  docs: string;
};

export type InstallPageProps = {
  title: string;
  accent?: string;
  lede?: string;
  packageName: string;
  version?: string;
  docs?: Link;
  repo?: Link;
  commands: InstallCommand[];
  features?: string[];
  steps?: InstallStep[];
  labels?: Partial<InstallPageLabels>;
};

export type ProjectDetailLabels = Pick<
  ProjectCardLabels,
  "stars" | "forks" | "lastCommit" | "topicsLabel" | "linksLabel"
>;

export type ProjectDetailProps = {
  project: ProjectRow;
  back?: Link;
  labels?: Partial<ProjectDetailLabels>;
};

export type ProjectIndexLabels = {
  topicsLabel: string;
  noProjects: string;
};

export type ProjectIndexProps = {
  title: string;
  accent?: string;
  lede?: string;
  projects: ProjectRow[];
  topics?: string[];
  value?: string;
  href?: (p: ProjectRow) => string;
  labels?: Partial<ProjectIndexLabels>;
};

export type ProviderPageLabels = ProviderCardLabels;

export type ProviderPageProps = {
  data: ProviderPageData;
  labels?: Partial<ProviderPageLabels>;
};
