import type {
  BookTone,
  CatalogItem,
  CodeLanguage,
  CommandPaletteGroup,
  CommandPaletteItem,
  ContactMessage,
  DropItem,
  ExperienceRole,
  FlowStepData,
  LineTab,
  MarqueeItem,
  NewsletterMessage,
  NotificationItem,
  PersonLink,
  PictureItem,
  ProjectRow,
  ProviderVendor,
  ReleaseInstaller,
  ReleaseStep,
  StepCard,
  TerminalLineData,
  ThreadComment,
} from "../data.ts";
import type { DonateOption } from "../donate/chains.ts";
import type { FirebaseAnalyticsConfig, FirebaseAnalyticsInput } from "../firebase-analytics.ts";
import type { LiveTileKind, LiveTileSnapshot } from "../live.ts";
import type { LiveBentoPreset, LiveBentoScene } from "../live-carousel.ts";
import type { ShaderMountLabels } from "../shaders/mount.ts";
import type { LogoLook } from "../logo.ts";
import type { MaterialTextLook } from "../material-text.ts";
import type { LineArtKind } from "../motion/line-art.ts";
import type { RingMotion, RingPreset } from "../motion/rings.ts";
import type { SceneKind } from "../motion/scenes/index.ts";
import type { ShaderRecipe } from "../shaders/catalog.ts";
import type { SocialPlatform } from "../social.ts";
import type { ThemeMode } from "../theme.ts";
import type { TweakField, TweaksConfig, TweaksState } from "../tweaks.ts";
import type { Tone } from "../tones.ts";
import type {
  ContactConfig,
  FamilyEntry,
  FooterColumn,
  HeadingLevel,
  Link,
  NavCta,
  NavItem,
  Newsletter,
  Picture,
  Side,
  Social,
  TocItem,
  TurnstileOptions,
} from "../vocabulary.ts";

export type MaterialGridProps = {
  preset?: string;
  presetLight?: string;
  live?: boolean;
  veil?: number;
  veilLight?: number;
  stain?: string;
  stainLight?: string;
  cell?: number;
};

export type MaterialWashProps = {
  preset?: string;
};

export type MaterialTextProps = {
  time?: number;
  look?: Partial<MaterialTextLook>;
  paused?: boolean;
};

export type AppMockProps = {
  kind?: "phone" | "desktop" | "web" | "terminal";
  title?: string;
};

export type BrandIconProps = {
  icon: { path: string };
  label?: string;
};

export type CommandProps = {
  command: string;
};

export type DataTableProps = {
  columns: string[];
  rows: string[][];
  variant?: "accent" | "lines";
  names?: number;
  accent?: number;
};

export type DiagonalHatchProps = {
  variant?: "corner" | "frame";
  spacing?: number;
  angle?: number;
  reach?: number;
  bend?: number;
};

export type DitherNameProps = {
  name: string;
  block?: number;
  animate?: boolean;
  hover?: boolean;
};

export type DotFieldProps = {
  gap?: number;
  reach?: number;
};

export type DotNameProps = {
  word: string;
  label?: string;
};

export type DragWindowLabels = {
  drag: string;
};

export type DragWindowProps = {
  title: string;
  drag?: boolean;
  bounds?: string;
  labels?: Partial<DragWindowLabels>;
};

export type FitWordmarkProps = {
  name: string;
  max?: number;
};

export type FooterColumnsLabels = {
  columns: string;
};

export type FooterColumnsProps = {
  columns: readonly FooterColumn[];
  linkClass?: string;
  labels?: Partial<FooterColumnsLabels>;
};

export type GlassProps = {
  variant?: "frost" | "smoke" | "tint" | "clear";
  grain?: boolean;
  as?: "div" | "section" | "article" | "aside" | "nav" | "header" | "span" | "li";
};

export type HeatFieldProps = {
  cell?: number;
  lens?: number;
  lift?: number;
};

export type HorizonRingsProps = {
  seed: string;
  awake?: boolean;
  label?: string;
  ripple?: boolean;
  paused?: boolean;
};

export type IconTileProps = {
  tone?: Tone;
};

export type LineArtProps = {
  kind: LineArtKind;
  fit?: boolean;
  held?: boolean;
};

export type LiveBentoCardLabels = {
  label: string;
  roledescription: string;
  slideRoledescription: string;
  pause: string;
  play: string;
  slidePosition: (index: number, total: number) => string;
  chooseScene: string;
  showScene: (title: string) => string;
};

export type LiveBentoCardProps = {
  preset?: LiveBentoPreset;
  items?: readonly LiveBentoScene[];
  label?: string;
  autoplay?: boolean;
  glass?: boolean;
  interval?: number;
  initial?: number;
  labels?: Partial<LiveBentoCardLabels>;
};

export type MarkProps = {
  symbol: string;
  size?: number;
  material?: string | null;
  look?: Partial<LogoLook>;
  paused?: boolean;
};

export type MarkerProps = {
  filled?: boolean;
};

export type NoticeProps = {
  tone?: "info" | "success" | "warning" | "destructive";
  title: string;
};

export type PixelNameProps = {
  text: string;
  label?: string;
  look?: "dots" | "glyphs";
  pitch?: number;
  min?: number;
  cols?: number;
  reach?: number;
};

export type ProductWindowLabels = {
  live: string;
};

export type ProductWindowProps = {
  preset?: string;
  panel?: boolean;
  chrome?: boolean;
  title?: string;
  live?: boolean;
  labels?: Partial<ProductWindowLabels>;
};

export type ResolveTitleProps = {
  text: string;
  as?: "h1" | "h2" | "p";
};

export type RingGaugeProps = {
  value: number;
  tone?: "primary" | "warning" | "destructive";
};

export type SceneLabels = {
  pause: string;
  play: string;
};

export type SceneProps = {
  kind: SceneKind;
  seed?: string;
  settings?: Record<string, unknown>;
  controls?: boolean;
  still?: boolean;
  labels?: Partial<SceneLabels>;
};

export type SceneStageProps = {
  kind?: SceneKind;
  seed?: string;
  settings?: Record<string, unknown>;
};

export type StatTileProps = {
  value: string;
  label: string;
  detail?: string;
  tone?: "outline" | "oxide";
  digits?: "sans" | "dot";
  accent?: boolean;
  rings?: string;
};

export type StatusRingProps = {
  state?: "on" | "off" | "stale";
  color?: string;
};

export type TagProps = {
  tone?: Tone;
  marker?: boolean;
  href?: string;
};

export type TerminalBodyProps = {
  style?: string | Record<string, string>;
};

export type TocProps = {
  items: TocItem[];
  current?: string;
  numbered?: boolean;
};

export type VoxelFieldProps = {
  size?: number;
  reach?: number;
  lift?: number;
  quiet?: boolean;
};

export type WashGlowProps = {
  preset?: string;
  base?: number;
  baseDark?: number;
  glow?: number;
  radius?: number;
};

export type WordmarkProps = {
  name: string;
  look?: Partial<LogoLook>;
  paused?: boolean;
};

export type CodeBlockProps = {
  code?: string;
  label?: string;
  copy?: boolean;
  langChip?: boolean;
  labels?: Partial<CodeBlockLabels>;
};

export type CodeBlockLabels = {
  versions: string;
};

export type CommandBarLabels = {
  copy: string;
};

export type CommandBarProps = {
  command: string;
  copy?: boolean;
  labels?: Partial<CommandBarLabels>;
};

export type CommandBoxProps = {
  command: string;
};

export type CornerRingsProps = {
  seed: string;
  color?: string;
  quiet?: boolean;
};

export type LiveNotificationProps = {
  snapshot?: LiveTileSnapshot;
  kind?: LiveTileKind;
  autoplay?: boolean;
  group?: string;
  controls?: unknown;
  icon?: unknown;
  onupdate?: (snapshot: LiveTileSnapshot) => void;
};

export type LiveWidgetLabels = {
  progress: string;
  pause: string;
  play: string;
  replay: string;
  trend: string;
  hoursAgo: (count: number) => string;
  now: string;
  complete: string;
  live: string;
  syncing: string;
};

export type LiveWidgetProps = {
  snapshot?: LiveTileSnapshot;
  kind?: LiveTileKind;
  autoplay?: boolean;
  presentation?: "widget" | "activity" | "notification";
  group?: string;
  labels?: Partial<LiveWidgetLabels>;
  controls?: unknown;
  icon?: unknown;
  onupdate?: (snapshot: LiveTileSnapshot) => void;
};

export type QuestionProps = {
  open?: boolean;
  number?: number;
  topic?: string;
  question?: string;
};

export type RingsLabels = {
  label: string;
};

export type RingsProps = {
  seed: string;
  label?: string;
  motion?: RingPreset | RingMotion;
  paused?: boolean;
  thin?: boolean;
  tall?: boolean;
  speed?: number;
  labels?: Partial<RingsLabels>;
};

export type SegmentedProps = {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onvaluechange?: (value: string) => void;
};

export type FooterFamilyLabels = {
  title: string;
};

export type FooterFamilyProps = {
  site?: string;
  title?: string;
  sites?: readonly FamilyEntry[];
  labels?: Partial<FooterFamilyLabels>;
};

export type LiveActivityProps = {
  snapshot?: LiveTileSnapshot;
  kind?: LiveTileKind;
  autoplay?: boolean;
  group?: string;
};

export type SurfaceTileProps = {
  preset: string;
  title: string;
  body: string;
  tag?: string;
  href?: string;
};

export type WindowChromeProps = {
  title: string;
  dots?: boolean;
};

export type ListRowProps = {
  href?: string;
  as?: "a" | "div" | "span";
};

export type TerminalWindowProps = {
  title: string;
};

export type CopyButtonLabels = {
  copy: string;
  copied: string;
};

export type CopyButtonProps = {
  text: string;
  label?: string;
  copy?: string;
  copied?: string;
  labels?: Partial<CopyButtonLabels>;
  oncopied?: (text: string) => void;
};

export type PictureCardProps = {
  title: string;
  summary?: string;
  dek?: string;
  meta?: string;
  tag?: string;
  image?: Picture;
  art?: LineArtKind;
  href?: string;
  as?: HeadingLevel;
  size?: "md" | "lg" | "xl" | "row";
  layout?: "stack" | "split";
  picture?: Side;
  more?: string;
  loading?: "lazy" | "eager";
  fetchpriority?: "high" | "low" | "auto";
  pictureClass?: string;
};

export type CodeLinesProps = {
  code: string;
  lang?: CodeLanguage;
};

export type ExperienceRailProps = {
  roles: ExperienceRole[];
};

export type TerminalLineProps = {
  line: TerminalLineData;
  wrap?: boolean;
};

export type StepCardsProps = {
  steps: StepCard[];
};

export type CatalogCardProps = {
  item: CatalogItem;
  picked?: boolean;
  onpick?: (id: string) => void;
};

export type ProjectRowsLabels = {
  label: string;
  explore: (name: string) => string;
};

export type ProjectRowsProps = {
  projects: ProjectRow[];
  href?: string;
  explore?: string;
  label?: string;
  labels?: Partial<ProjectRowsLabels>;
};

export type ReleaseLoopLabels = {
  label: string;
  installers: string;
};

export type ReleaseLoopProps = {
  version?: string;
  label?: string;
  listLabel?: string;
  steps?: ReleaseStep[];
  installers?: ReleaseInstaller[];
  labels?: Partial<ReleaseLoopLabels>;
};

export type FooterSocialsLabels = {
  socials: string;
};

export type FooterSocialsProps = {
  socials?: readonly Social[];
  links?: readonly { label: string; href: string }[];
  labels?: Partial<FooterSocialsLabels>;
};

export type SiteFooterLabels = {
  followRss: string;
};

export type SiteFooterProps = {
  labels?: Partial<SiteFooterLabels>;
  wordmark?: string;
  site?: string;
  lede?: string;
  tagline?: string;
  columns?: readonly FooterColumn[];
  note?: string;
  rss?: string | false;
  maker?: string | false;
  family?: boolean;
  more?: boolean;
  credit?: boolean;
  signature?: string | false;
  edit?: Link;
  href?: string;
  legal?: string;
  variant?: "calm" | "columns" | "simple" | "minimal";
  socials?: readonly Social[];
  github?: string;
  x?: string;
  size?: "default" | "wide";
};

export type NavBarProps = {
  cta?: NavCta | false;
  secondary?: Link;
  github?: string | false;
  align?: "start" | "end";
  variant?: "bar" | "floating" | "centered";
  sticky?: boolean;
  toggle?: boolean;
  announcement?: AnnouncementItem | null;
  announcementKey?: string;
  wordmark?: string;
  maker?: string | false;
  href?: string;
  site?: string;
  size?: "default" | "wide";
  rowClass?: string;
  links?: readonly NavItem[];
  currentPath?: string;
  labels?: Partial<NavBarLabels>;
};

export type NavBarLabels = {
  main: string;
  more: string;
  menu: string;
  github: string;
  closeAnnouncement: string;
};

export type PictureGridLabels = {
  all: string;
};

export type PictureGridProps = {
  items: readonly PictureItem[];
  href?: string;
  filter?: string;
  all?: string;
  labels?: Partial<PictureGridLabels>;
};

export type NewsletterFormProps = {
  variant?: "inline" | "stacked";
  config?: Newsletter;
  label?: string;
  submit?: string;
  value?: string;
  prefill?: boolean;
  uid?: string;
  messages?: Partial<Record<NewsletterMessage, string>>;
  note?: boolean;
  retryAfter?: number;
  labels?: Partial<NewsletterFormLabels>;
};

export type NewsletterFormLabels = {
  label: string;
  placeholder: string;
  submit: string;
  invalid: string;
  captcha: string;
  sending: string;
  done: string;
  busy: string;
  failed: string;
  offline: string;
};

export type AnnouncementItem = { text: string; href: string; preset?: string; id?: string };

export type AnnouncementLabels = {
  dismiss: string;
};

export type AnnouncementProps = {
  announcement: AnnouncementItem;
  storageKey?: string;
  labels?: Partial<AnnouncementLabels>;
};

export type BannerLabels = {
  dismiss: string;
};

export type BannerProps = {
  variant?: "card" | "bar";
  floating?: boolean;
  placement?: "end" | "start" | "center";
  tone?: Tone;
  title?: string;
  description?: string;
  dismissible?: boolean;
  persist?: string;
  open?: boolean;
  labels?: Partial<BannerLabels>;
  ondismiss?: (key: string | undefined) => void;
};

export type ConsentBannerLabels = {
  decline: string;
  accept: string;
  choose: string;
  save: string;
  back: string;
  acknowledge: string;
  policy: string;
  essential: string;
  essentialNote: string;
  essentialLabel: string;
};

export type ConsentBannerProps = {
  kinds?: readonly { id: string; label: string; body: string }[];
  policy?: string;
  title?: string | false;
  lede?: string;
  labels?: Partial<ConsentBannerLabels>;
  variant?: "card" | "bar";
  floating?: boolean;
  placement?: "end" | "start" | "center";
  storageKey?: string;
  mode?: "choice" | "notice";
  open?: boolean;
  icon?: false;
  onsave?: (allowed: string[]) => void;
};

export type BookLabels = {
  label: string;
};

export type BookProps = {
  title: string;
  note?: string;
  tone?: BookTone;
  depth?: number;
  rest?: [number, number];
  label?: string;
  turned?: boolean;
  labels?: Partial<BookLabels>;
};

export type ShaderMaterialLabels = ShaderMountLabels & {
  staticPreview: string;
};

export type ShaderMaterialProps = {
  preset?: string;
  recipe?: ShaderRecipe;
  animated?: boolean;
  time?: number;
  output?: 0 | 1 | 2 | 3;
  quality?: number;
  compare?: number;
  controls?: boolean;
  rendering?: "image" | "live";
  poster?: string;
  posterSrcset?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
  fetchpriority?: "high" | "low" | "auto";
  opacity?: number;
  transparent?: boolean;
  blend?: "normal" | "multiply" | "screen";
  posters?: readonly string[];
  labels?: Partial<ShaderMaterialLabels>;
};

export type BandArcsProps = Record<never, never>;

export type InlineCodeProps = Record<never, never>;

export type QuestionsProps = Record<never, never>;

export type RingFieldProps = Record<never, never>;

export type ThemeToggleLabels = {
  toggle: string;
  toLight: string;
  toDark: string;
};

export type ThemeToggleProps = {
  label?: string;
  toLight?: string;
  toDark?: string;
  labels?: Partial<ThemeToggleLabels>;
  onchange?: (dark: boolean) => void;
};

export type ComboboxLabels = {
  placeholder: string;
  searchPlaceholder: string;
  empty: string;
};

export type ComboboxProps = {
  placeholder?: string;
  searchPlaceholder?: string;
  empty?: string;
  labels?: Partial<ComboboxLabels>;
};

export type ThemeInitProps = {
  fallback?: ThemeMode;
  key?: string;
};

export type SocialIconProps = {
  platform: SocialPlatform;
  label?: string;
};

export type ThemedImageProps = {
  image: Picture;
  loading?: "lazy" | "eager";
  fetchpriority?: "high" | "low" | "auto";
  sizes?: string;
  width?: number;
  height?: number;
};

export type FlowStepsProps = {
  steps: FlowStepData[];
};

export type FileDropLabels = {
  label: string;
  prompt: string;
  remove: (name: string) => string;
  uploading: (name: string) => string;
};

export type FileDropProps = {
  label?: string;
  accept?: string;
  hint?: string;
  multiple?: boolean;
  items?: DropItem[];
  labels?: Partial<FileDropLabels>;
  onfiles?: (files: File[]) => void;
  onremove?: (item: DropItem) => void;
};

export type CommentListLabels = {
  reply: string;
  author: string;
};

export type CommentListProps = {
  comments: ThreadComment[];
  labels?: Partial<CommentListLabels>;
};

export type CommentComposerLabels = {
  add: string;
  replyingTo: (name: string) => string;
  placeholder: string;
  markdown: string;
  post: string;
  cancel: string;
};

export type CommentPost = (body: string, replyTo?: ThreadComment) => void;

export type CommentComposerProps = {
  labels?: Partial<CommentComposerLabels>;
  onpost?: CommentPost;
};

export type CommentThreadLabels = {
  title: string;
} & CommentListLabels &
  CommentComposerLabels;

export type CommentThreadProps = {
  comments: ThreadComment[];
  composer?: boolean;
  onpost?: CommentPost;
  label?: string;
  labels?: Partial<CommentThreadLabels>;
};

export type NotificationListLabels = {
  title: string;
  newCount: (count: number) => string;
  markAllRead: string;
  unread: string;
};

export type NotificationListProps = {
  items: NotificationItem[];
  label?: string;
  readable?: boolean;
  labels?: Partial<NotificationListLabels>;
  onread?: (ids: string[]) => void;
};

export type LineTabsProps = {
  tabs: LineTab[];
  value?: string;
  label: string;
};

export type DonateWalletLabels = {
  group: string;
  testnet: string;
  sendFromBrowser: (ticker: string, chain: string) => string;
  enterAmount: (ticker: string) => string;
  walletHolds: (amount: string, ticker: string, chain: string) => string;
  rejected: (chain: string) => string;
  amountLabel: (ticker: string) => string;
  send: string;
  sendAll: string;
  available: (amount: string, ticker: string) => string;
  from: (account: string) => string;
  pending: string;
  waiting: string;
  connect: (wallet: string) => string;
  connectAny: string;
  network: (chain: string) => string;
  approve: string;
  confirm: (chain: string) => string;
  sent: (amount: string, ticker: string, chain: string) => string;
  bitcoinPending: string;
  chainPending: (chain: string) => string;
  viewOn: (host: string) => string;
  sendAnother: string;
  walletMissing: (family: string, chain: string, wallets: string) => string;
  payFromApp: string;
  openWalletApp: string;
  cancelled: string;
  addChain: (chain: string) => string;
  notAllowed: (chain: string) => string;
  insufficient: (ticker: string, fee?: string) => string;
  refused: string;
};

export type CryptoDonateLabels = Omit<DonateWalletLabels, "group"> & {
  walletGroup: string;
  title: string;
  intro: string;
  coinPicker: (name: string) => string;
  pickerPlaceholder: string;
  pickerSearchLabel: string;
  pickerEmpty: string;
  noMatch: (query: string) => string;
  qrLabel: (ticker: string, chain: string) => string;
  searchPlaceholder: string;
  searchLabel: string;
  coinGroup: string;
  chainCount: (count: number) => string;
  chainGroup: string;
  chainsPrompt: (ticker: string, count: number) => string;
  addressLabel: (ticker: string, chain: string) => string;
  copyAddress: string;
  tokenContract: string;
  warning: (ticker: string, chain: string) => string;
};

export type CryptoDonateProps = {
  options: readonly DonateOption[];
  variant?: "panel" | "compact" | "rows" | "band";
  coin?: string;
  chain?: string;
  title?: string;
  intro?: string;
  note?: string;
  labels?: Partial<CryptoDonateLabels>;
};

export type CommandPaletteLabels = {
  title: string;
  placeholder: string;
  suggestions: string;
  nothingMatches: (search: string) => string;
  open: string;
  actions: string;
  searchActions: string;
  actionsFor: (title: string) => string;
};

export type CommandPaletteProps = {
  groups: CommandPaletteGroup[];
  open?: boolean;
  modal?: boolean;
  placeholder?: string;
  hotkey?: boolean;
  labels?: Partial<CommandPaletteLabels>;
};

export type MaterialCardProps = {
  title: string;
  preset?: string;
  seed?: string;
  href?: string;
  named?: boolean;
  animated?: boolean;
  sizes?: string;
};

export type MaterialStageProps = {
  preset?: string;
  seed?: string;
  window?: "solid" | "none";
  title?: string;
  padding?: "sm" | "md" | "lg";
  named?: boolean;
  animated?: boolean;
  sizes?: string;
};

export type BentoProps = Record<never, never>;

export type RollingNumberProps = {
  value: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
};

export type PersonCardLabels = {
  socialOn: (name: string, platform: string) => string;
};

export type PersonCardProps = {
  name: string;
  role: string;
  bio?: string;
  src?: string;
  links?: PersonLink[];
  variant?: "card" | "row";
  labels?: Partial<PersonCardLabels>;
};

export type SidebarLabels = {
  title: string;
  description: string;
};

export type FirebaseAnalyticsProps = {
  config?: FirebaseAnalyticsInput | FirebaseAnalyticsConfig | null;
  enabled?: boolean;
  version?: string;
  performance?: boolean;
  consent?: boolean;
};

export type TurnstileProps = {
  sitekey?: string;
  action?: string;
  cData?: string;
  size?: "normal" | "flexible" | "compact";
  appearance?: "always" | "execute" | "interaction-only";
  language?: string;
  responseFieldName?: string;
  options?: TurnstileOptions;
};

export type ContactFormLabels = {
  nameLabel: string;
  emailLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  subjectLabel?: string;
  submit: string;
  sending: string;
  done: string;
  invalid: string;
  required: string;
  captcha: string;
  busy: string;
  failed: string;
  offline: string;
};

export type ContactFormProps = {
  config?: ContactConfig;
  fields?: { name?: boolean; subject?: boolean };
  honeypot?: string | false;
  turnstile?: false | TurnstileOptions;
  retryAfter?: number;
  uid?: string;
  messages?: Partial<Record<ContactMessage, string>>;
  labels?: Partial<ContactFormLabels>;
  onsubmitted?: (detail: { name?: string; email: string; subject?: string; message: string }) => void;
};

export type MarqueeLabels = {
  label: string;
};

export type MarqueeProps = {
  items: MarqueeItem[];
  label?: string;
  speed?: number;
  labels?: Partial<MarqueeLabels>;
};

export type FeedbackWidgetLabels = {
  label: string;
  question: string;
  yes: string;
  no: string;
  thanks: string;
};

export type FeedbackWidgetProps = {
  question?: string;
  options?: { value: string; label: string }[];
  thanks?: string;
  path?: string;
  value?: string;
  labels?: Partial<FeedbackWidgetLabels>;
  onfeedback?: (detail: { value: string; path?: string }) => void;
};

export type ProjectCardLabels = {
  stars: (count: number) => string;
  forks: (count: number) => string;
  lastCommit: (date: string) => string;
  topicsLabel: string;
  linksLabel: string;
};

export type ProjectCardProps = {
  project: ProjectRow;
  href?: string;
  labels?: Partial<ProjectCardLabels>;
};

export type ProviderCardLabels = {
  docs: string;
  signup: string;
  pricing: string;
  models: string;
  baseUrl: string;
  apiKey: string;
};

export type ProviderCardProps = {
  provider: ProviderVendor;
  labels?: Partial<ProviderCardLabels>;
};

export type SearchModalLabels = {
  loading: string;
  resultsLabel: string;
  hint: string;
  nothingMatches: (query: string) => string;
};

export type SearchModalProps = {
  open?: boolean;
  placeholder?: string;
  hotkey?: boolean;
  results?: CommandPaletteItem[];
  loading?: boolean;
  query?: string;
  labels?: Partial<SearchModalLabels>;
  onquery?: (q: string) => void;
  onselect?: (item: CommandPaletteItem) => void;
};

export type TweaksInitProps = {
  config?: TweaksConfig;
};

export type TweaksPanelLabels = {
  label: string;
  reset: string;
};

export type TweaksPanelProps = {
  config: TweaksConfig;
  fields?: TweakField[];
  value?: TweaksState;
  labels?: Partial<TweaksPanelLabels>;
  onchange?: (state: TweaksState) => void;
};
