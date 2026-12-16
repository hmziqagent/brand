import type { Channel, DateInput, Picture } from "./vocabulary.ts";
import type { HeadImage } from "./head.ts";
import type { LineArtKind } from "./motion/line-art.ts";
import type { EmblemShape } from "./motion/scenes/emblem.ts";
import type { Tone } from "./tones.ts";

export type BookStep = {
  n: string;
  label: string;
  title: string;
  body: string;
  meta: [string, string];
  doc: { title: string; art: LineArtKind; tone: BookTone };
};

export type BookStepsData = {
  title: string;
  accent?: string;
  seed: string;
  back: { title: string; body: string };
  steps: BookStep[];
};

export type BookTone = "oxide" | "ink" | "paper";

export type ExperienceRole = { org: string; role: string; dates: string; year: string; line: string; now?: boolean };

export type StackDiscipline = {
  href?: string;
  n: string;
  name: string;
  title: string;
  dek: string;
  art: LineArtKind;
  tools: string[];
};

export type ChangeKind = string;

export type DocsMenu = readonly (readonly [title: string | null, pages: readonly DocsPage[]])[];

export type DocsPage = { title: string; href: string };

export type FaqItem = readonly [topic: string | undefined, question: string, answer: string];

export type InstallStep = {
  title: string;
  body: string;
  command?: string;
  commands?: readonly (readonly [manager: string, command: string])[];
};

export type PostBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "code"; text: string; lang?: "bash" | "json" | "python" | "rust" | "toml" | "typescript" | "text" }
  | { kind: "links"; items: { label: string; href: string; text: string }[] };

export type PostSection = { id: string; title: string; blocks: PostBlock[] };

export type ReleasePictureInfo = { tag: string; caption: string; drawing?: boolean };

export type SpotState = { current: string | null };

/** @deprecated use Site.topicTone */
export type TopicTone = (topic: string) => Tone | undefined;

export type Crumb = { label: string; href?: string };

export type FormResult = { message: string; field?: string } | undefined;

export type PasswordRule = { label: string; pattern: string };

export type PricingBilling = { label: string; options: string[] };

export type PricingCell = boolean | string;

export type PricingCompareData = {
  title: string;
  accent: string;
  lede?: string;
  corner: string;
  groups: PricingGroup[];
  foot: string;
};

export type PricingFaqData = { title: string; lede?: string; items: { q: string; a: string }[] };

export type PricingGroup = { name: string; rows: [string, ...PricingCell[]][] };

export type PricingHeroData = { title: string; accent: string; lede?: string };

export type PricingTier = {
  name: string;
  tab: string;
  for: string;
  art: LineArtKind;
  amount: string[];
  unit: string[];
  short: string[];
  note: string[];
  cta: string;
  act: string;
  href?: string;
  pick?: boolean;
  badge?: string;
  items: string[];
};

export type ShellPart = { text: string; tone?: "function" | "string" | "keyword" };

export type TerminalLineData =
  | ["cmd", string]
  | ["note", string]
  | ["step", string, string?]
  | ["ok", string]
  | ["kv", string, string];

export type Token = { content: string; color?: string };

export type Workspace = {
  id: string;
  name: string;
  symbol: string;
  href: string;
};

export type CodeLanguage =
  | "bash"
  | "css"
  | "html"
  | "json"
  | "python"
  | "rust"
  | "svelte"
  | "toml"
  | "typescript"
  | "text";

export type RowActionItem = {
  label: string;
  href?: string;
  action?: string;
  tone?: "destructive";
  disabled?: boolean;
};

export type StepCard = {
  n?: string;
  word: string;
  title: string;
  body: string;
};

export type CatalogItem = {
  id: string;
  title: string;
  line?: string;
  tag?: string;
  rows?: { label: string; value: string }[];
  icon?: { path: string };
  letter?: string;
  label?: string;
};

export type Surface = {
  title: string;
  body: string;
  tag?: string;
  preset: string;
  mock: { kind: "phone" | "desktop" | "web" | "terminal"; title?: string };
  href?: string;
};

export type ProjectLink = { label: string; href: string; external?: boolean };

export type ProjectRow = {
  id: string;
  name: string;
  symbol: string;
  preset: string;
  category: string;
  title: string;
  body: string;
  facts: string[];
  href?: string;
  stars?: number;
  forks?: number;
  lastCommit?: string;
  topics?: string[];
  links?: ProjectLink[];
  status?: string;
  kind?: string;
  language?: string;
  panel?:
    | { kind: "terminal"; title: string; lines: TerminalLineData[] }
    | { kind: "code"; title: string; code: string };
};

export type ProviderVendor = {
  id: string;
  name: string;
  href?: string;
  tagline?: string;
  icon?: { path: string };
  letter?: string;
  baseUrl?: string;
  models?: string[];
  apiKeyEnv?: string;
  pricing?: string;
  docsHref?: string;
  signupHref?: string;
  notes?: string[];
};

export type ProviderPageData = {
  title: string;
  accent?: string;
  lede?: string;
  providers: ProviderVendor[];
  compare?: { columns: string[]; rows: string[][] };
  faq?: PricingFaqData;
};

export type ServiceSection = {
  id: string;
  title: string;
  accent?: string;
  lede?: string;
  paragraphs?: string[];
  items?: CatalogItem[];
};

export type ReleaseStep = {
  label: string;
  detail: string;
  log: string;
};

export type ReleaseInstaller = {
  os: "mac" | "windows" | "linux";
  target: string;
  file: string;
  sign: string;
  size: string;
  href?: string;
  label?: string;
};

export type ReleaseChannel = {
  id: string;
  version: string;
  date?: DateInput;
  assets: ReleaseInstaller[];
  notesHref?: string;
};

export type PersonLink = { label: string; href: string; icon: { path: string } };

export type ContactPerson = {
  name: string;
  role: string;
  years: string;
  cv: string;
  status: string;
  links?: PersonLink[];
};

export type Commitment = { n: string; title: string; body: string; emblem?: EmblemShape };

export type CommitmentsData = {
  title: string;
  seed: string;
  items: Commitment[];
};

export type ChannelData = Omit<Channel, "icon">;

export type ContactDirectData = {
  title: string;
  lede?: string;
  pick?: string;
  replies: string;
  person: ContactPerson;
  channels: ChannelData[];
  how: BookStepsData;
  facts: { seed: string; items: { value: string; label: string; oxide?: boolean }[] };
  faq: PricingFaqData;
};

export type AboutEssayData = {
  title: string;
  accent: string;
  lede?: string;
  believe: {
    title: string;
    lead: { before: string; hit: string; after: string };
    paragraphs: string[];
  };
  commitments: CommitmentsData;
  stack: { title: string; aside?: string; foot: string; items: StackDiscipline[] };
  who: {
    title: string;
    body: string;
    bio: string;
    links: { work: string; cv: string };
    roles: ExperienceRole[];
  };
  person: ContactPerson;
};

export type PersonalSocialLink = {
  label: string;
  href: string;
};

export type SiteHeadImage = HeadImage | Picture;

export type PictureItem = {
  title: string;
  summary?: string;
  dek?: string;
  meta?: string;
  tag?: string;
  image?: Picture;
  art?: LineArtKind;
  href?: string;
  group?: string;
};

export type NewsletterMessage = "invalid" | "captcha" | "sending" | "done" | "busy" | "failed" | "offline";

export type ContactMessage = "invalid" | "required" | "captcha" | "sending" | "done" | "busy" | "failed" | "offline";

export type TestimonialItem = {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  rating?: number;
  avatar?: Picture;
  href?: string;
};

export type MarqueeItem = {
  label: string;
  href?: string;
  icon?: { path: string };
  letter?: string;
};

export type AuthProvider = {
  id: string;
  label: string;
  href?: string;
};

export type FlowStepData = {
  name: string;
  when: string;
  caption: string;
};

export type DropItem = {
  id: string;
  name: string;
  size: number;
  progress?: number;
  error?: string;
};

export type ThreadComment = {
  id: string;
  name: string;
  at: string;
  body: string;
  author?: boolean;
  replies?: ThreadComment[];
};

export type NotificationItem = {
  id: string;
  title: string;
  body?: string;
  at: string;
  day: string;
  unread?: boolean;
  href?: string;
};

export type LineTab = {
  value: string;
  label: string;
  count?: number;
};

export type InstallCommand = readonly [manager: string, command: string];

export type CommandPaletteAction = {
  label: string;
  shortcut?: string[];
  href?: string;
};

export type CommandPaletteItem = {
  id: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  meta?: string;
  kind?: string;
  shortcut?: string[];
  keywords?: string[];
  primary?: string;
  href?: string;
  actions?: CommandPaletteAction[];
};

export type CommandPaletteGroup = {
  heading: string;
  items: CommandPaletteItem[];
};
