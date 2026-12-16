import type { AuthProvider, Crumb, RowActionItem } from "../data.ts";
import type { ThemeMode } from "../theme.ts";

export type AppPageProps = {
  width?: "default" | "narrow" | "wide";
};

export type AppTableFrameProps = {
  stickyFirstColumn?: boolean;
};

export type AuthLayoutProps = {
  variant?: "centered" | "split";
  title: string;
  description?: string;
};

export type CollectionToolbarLabels = {
  searchPlaceholder: string;
  clearSearch: string;
  updating: string;
  clearFilters: string;
};

export type CollectionToolbarProps = {
  labels?: Partial<CollectionToolbarLabels>;
  search?: { value: string; label: string; placeholder?: string };
  clearFiltersHref?: string;
  busy?: boolean;
  hotkey?: boolean;
  name?: string;
};

export type DataStateLabels = {
  loading: string;
};

export type DataStateProps = {
  labels?: Partial<DataStateLabels>;
  status: "pending" | "error" | "success";
  isEmpty?: boolean;
  delay?: number;
  loadingLabel?: string;
};

export type DetailListLabels = {
  notSet: string;
};

export type DetailListProps = {
  labels?: Partial<DetailListLabels>;
  layout?: "rows" | "grid";
  columns?: 2 | 3;
};

export type ForgotPasswordFormLabels = {
  email: string;
  emailPlaceholder: string;
  sent: (email: string) => string;
  sending: string;
  sendAgainIn: (seconds: number) => string;
  sendAgain: string;
  sendReset: string;
};

export type ForgotPasswordFormProps = {
  pending?: boolean;
  sentTo?: string;
  resendAfter?: number;
  links: { signIn: string };
  labels?: Partial<ForgotPasswordFormLabels>;
};

export type FormActionsLabels = {
  saveChanges: string;
  saving: string;
  saved: string;
  unsaved: string;
};

export type FormActionsProps = {
  labels?: Partial<FormActionsLabels>;
  dirty: boolean;
  pending: boolean;
  saved?: boolean;
  error?: string;
  submitLabel?: string;
  form?: string;
};

export type FormFooterProps = {
  error?: string;
};

export type MetricTrendLabels = {
  noChange: string;
  up: string;
  down: string;
  points: (amount: string, count: number) => string;
};

export type MetricTrendProps = {
  labels?: Partial<MetricTrendLabels>;
  change: number;
  good?: "up" | "down" | "neither";
  format?: "percent" | "points" | "number";
  comparison?: string;
};

export type NoResultsLabels = {
  defaultNoun: string;
  filteredTitle: (noun: string) => string;
  queryTitle: (query: string) => string;
  searchTitle: string;
  filteredDescription: string;
  searchDescription: string;
  clearFilters: string;
  clearSearch: string;
};

export type NoResultsProps = {
  labels?: Partial<NoResultsLabels>;
  query?: string;
  filtered?: boolean;
  clearHref?: string;
  onClear?: () => void;
  noun?: string;
};

export type ResetPasswordFormLabels = {
  newPassword: string;
  expiredTitle: string;
  expiredLine: string;
  invalidTitle: string;
  invalidLine: string;
  askNewLink: string;
  changedTitle: string;
  changedLine: string;
  signIn: string;
  changing: string;
  changePassword: string;
  passwordInput?: Partial<PasswordInputLabels>;
};

export type ResetPasswordFormProps = {
  pending?: boolean;
  status?: "ready" | "expired" | "invalid" | "done";
  links: { forgotPassword: string; signIn: string };
  labels?: Partial<ResetPasswordFormLabels>;
};

export type SignInFormLabels = {
  email: string;
  emailPlaceholder: string;
  password: string;
  forgotPassword: string;
  or: string;
  signingIn: string;
  signIn: string;
  passwordInput?: Partial<PasswordInputLabels>;
  providers?: Partial<ProviderButtonsLabels>;
};

export type SignInFormProps = {
  pending?: boolean;
  values?: { email?: string };
  links: { signUp?: string; forgotPassword?: string };
  labels?: Partial<SignInFormLabels>;
};

export type SignUpFormLabels = {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  passwordRulesLabel: string;
  or: string;
  creatingAccount: string;
  createAccount: string;
  passwordInput?: Partial<PasswordInputLabels>;
  providers?: Partial<ProviderButtonsLabels>;
};

export type SignUpFormProps = {
  pending?: boolean;
  values?: { name?: string; email?: string };
  links: { signIn?: string; terms?: string; privacy?: string };
  labels?: Partial<SignUpFormLabels>;
};

export type SkeletonDetailsProps = {
  rows?: number;
};

export type SkeletonStatsProps = {
  count?: number;
};

export type SkeletonTableProps = {
  rows?: number;
  columns?: string[];
};

export type SkeletonTextProps = {
  lines?: number;
};

export type SortableHeadProps = {
  label: string;
  sorted?: false | "asc" | "desc";
  href?: string;
  onSort?: () => void;
};

export type SortMenuLabels = {
  sort: string;
};

export type SortMenuProps = {
  labels?: Partial<SortMenuLabels>;
  options: { value: string; label: string }[];
  value: string;
  hrefFor?: (sort: string) => string;
  onSort?: (sort: string) => void;
  label?: string;
  name?: string;
};

export type StatGridProps = {
  columns?: 2 | 3 | 4;
};

export type TableSkeletonRowsProps = {
  rows?: number;
  columns: string[];
};

export type TableStateRowProps = {
  colSpan: number;
};

export type UsageMeterLabels = {
  limitReached: string;
  noLimit: string;
  usage: (used: string, limit: string, unit: string, count: number) => string;
};

export type UsageMeterProps = {
  labels?: Partial<UsageMeterLabels>;
  label: string;
  used: number;
  limit: number | null;
  unit: string;
  locale?: string;
  resetsOn?: string;
  variant?: "bar" | "ring";
  warnAt?: number;
  limitMessage?: string;
};

export type MeterSegment = {
  label?: string;
  value: number;
  tone?: "primary" | "warning" | "destructive" | "muted";
};

export type SegmentedMeterProps = UsageMeterProps & {
  segments?: MeterSegment[];
};

export type VerifyEmailLabels = {
  verifiedTitle: string;
  verifiedLine: string;
  continue: string;
  expiredTitle: string;
  expiredLine: string;
  sendNew: string;
  sending: string;
  codeSent: (digits: number, email: string) => string;
  codeLabel: string;
  verifying: string;
  verify: string;
  sendAgain: string;
  sendAgainIn: (seconds: number) => string;
};

export type VerifyEmailProps = {
  email: string;
  status?: "sent" | "verifying" | "verified" | "expired";
  pending?: boolean;
  resendAfter?: number;
  codeLength?: number;
  continueHref?: string;
  labels?: Partial<VerifyEmailLabels>;
};

export type WorkspaceSwitcherLabels = {
  workspaces: string;
  create: string;
};

export type WorkspaceSwitcherProps = {
  labels?: Partial<WorkspaceSwitcherLabels>;
  currentId: string;
  createHref?: string;
};

export type AppShellLabels = {
  skip: string;
  openMenu: string;
  mainNav: string;
  menu: string;
  menuDescription: string;
};

export type AppShellProps = {
  labels?: Partial<AppShellLabels>;
  currentPath: string;
  layout?: "sidebar" | "top";
  width?: "default" | "narrow" | "wide";
  open?: boolean;
};

export type DetailSectionProps = {
  title: string;
  description?: string;
  tone?: "default" | "destructive";
};

export type FilterChipLabels = {
  filter: string;
  empty: string;
  apply: string;
  filterBy: (label: string) => string;
  remove: (label: string) => string;
  summary: (label: string, value: string) => string;
  selected: (label: string, count: number) => string;
};

export type FilterChipProps = {
  labels?: Partial<FilterChipLabels>;
  label: string;
  name: string;
  options: { value: string; label: string; count?: number }[];
  value: string[];
  multiple?: boolean;
  searchable?: boolean;
  removeHref?: string;
  onApply?: (value: string[]) => void;
  onRemove?: () => void;
};

export type RecordSheetLabels = {
  saveChanges: string;
  cancel: string;
  close: string;
  discardTitle: string;
  discardDescription: string;
  keepEditing: string;
  discard: string;
};

export type RecordSheetProps = {
  labels?: Partial<RecordSheetLabels>;
  title: string;
  description?: string;
  dirty: boolean;
  pending: boolean;
  error?: string;
  submitLabel?: string;
  successMessage?: string;
  formId: string;
  breakpoint?: number;
};

export type FieldRowProps = {
  for?: string;
  orientation?: "vertical" | "horizontal";
  controlSlot?: string;
};

export type SettingRowLabels = {
  saving: string;
  saved: string;
  saveFailed: string;
  retry: string;
};

export type SettingRowProps = {
  labels?: Partial<SettingRowLabels>;
  label: string;
  description?: string;
  for?: string;
  orientation?: "horizontal" | "vertical";
  error?: string;
  status?: "idle" | "saving" | "saved" | "error";
};

export type SettingsBlockProps = {
  tone?: "default" | "destructive";
};

export type SettingsFooterProps = {
  tone?: "default" | "destructive";
};

export type SettingsSectionProps = {
  title: string;
  description?: string;
  tone?: "default" | "destructive";
};

export type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  href?: string;
  status?: "pending" | "error" | "success";
  retryHref?: string;
};

export type TablePaginationLabels = {
  pages: string;
  rowsPerPage: string;
  previousPage: string;
  nextPage: string;
  empty: string;
  range: (from: string, to: string, total: string, count: number) => string;
  perPage: (size: string, count: number) => string;
};

export type TablePaginationProps = {
  labels?: Partial<TablePaginationLabels>;
  page: number;
  pageSize: number;
  total: number;
  pageHref?: (page: number) => string;
  onPage?: (page: number) => void;
  onPageSize?: (size: number) => void;
  pageSizes?: number[];
  navLabel?: string;
};

export type EmptyStateProps = {
  art?: "icon" | "rings" | "none";
  seed?: string;
  title: string;
  as?: "h2" | "h3" | "p";
  lede?: string;
  description?: string;
  size?: "page" | "section" | "compact";
};

export type RowCheckboxProps = {
  checked?: boolean;
  label: string;
};

export type SelectAllCheckboxLabels = {
  label: string;
};

export type SelectAllCheckboxProps = {
  labels?: Partial<SelectAllCheckboxLabels>;
  checked?: boolean;
  indeterminate?: boolean;
  label?: string;
};

export type ErrorStateLabels = {
  failedTitle: string;
  failedDescription: string;
  offlineTitle: string;
  offlineDescription: string;
  deniedTitle: string;
  deniedDescription: string;
  notFoundTitle: string;
  notFoundDescription: string;
  retry: string;
  retrying: string;
  details: string;
  loaded: string;
  retryFailed: string;
};

export type ErrorStateProps = {
  labels?: Partial<ErrorStateLabels>;
  kind?: "failed" | "offline" | "denied" | "not-found";
  title?: string;
  description?: string;
  retryHref?: string;
  retry?: boolean;
  retrying?: boolean;
  reloadOnline?: boolean;
  details?: string;
  size?: "page" | "section" | "compact";
};

export type AppPageHeaderLabels = {
  tabs: string;
  breadcrumb: string;
};

export type AppPageHeaderProps = {
  labels?: Partial<AppPageHeaderLabels>;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  back?: { label: string; href: string };
  tabs?: { label: string; href: string; count?: number }[];
  currentPath?: string;
  tabsLabel?: string;
};

export type PageTabsLabels = {
  tabs: string;
};

export type PageTab = {
  label: string;
  href?: string;
  onSelect?: () => void;
  count?: number;
  active?: boolean;
};

export type PageTabsProps = {
  labels?: Partial<PageTabsLabels>;
  tabs: PageTab[];
  label?: string;
  sticky?: boolean;
};

export type RowActionsProps = {
  label: string;
  items: RowActionItem[];
};

export type SkeletonSettingsProps = {
  rows?: number | { description?: [number, number] }[];
  description?: [number, number];
  orientation?: "vertical" | "horizontal";
  control?: "field" | "switch" | "button";
  footer?: boolean;
};

export type InlineConfirmLabels = {
  question: string;
  confirm: string;
  cancel: string;
};

export type InlineConfirmProps = {
  labels?: Partial<InlineConfirmLabels>;
  destructive?: boolean;
  onConfirm: () => void;
};

export type ConfirmActionLabels = {
  cancel: string;
  failed: string;
  typeToConfirm: (word: string) => string;
  hint: string;
};

export type ConfirmActionProps = {
  labels?: Partial<ConfirmActionLabels>;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "destructive" | "default";
  confirmText?: string;
  successMessage?: string;
  open?: boolean;
  returnFocus?: boolean | string | HTMLElement;
};

export type ToasterLabels = {
  notifications: string;
  close: string;
};

export type ToasterProps = {
  labels?: Partial<ToasterLabels>;
};

export type BulkActionBarLabels = {
  label: string;
  selected: (count: number) => string;
  selectAll: (total: string, count: number) => string;
  clear: string;
};

export type BulkActionBarProps = {
  labels?: Partial<BulkActionBarLabels>;
  count: number;
  total?: number;
  allIds?: readonly string[];
};

export type UserMenuLabels = {
  theme: string;
  light: string;
  dark: string;
  system: string;
};

export type UserMenuProps = {
  labels?: Partial<UserMenuLabels>;
  user: { name: string; email: string; avatarUrl?: string };
  theme?: ThemeMode;
  themeChoice?: boolean;
};

export type ProviderButtonsLabels = {
  continueWith: (provider: string) => string;
};

export type ProviderButtonsProps = {
  providers: AuthProvider[];
  labels?: Partial<ProviderButtonsLabels>;
};

export type PasswordInputLabels = {
  show: string;
  hide: string;
};

export type PasswordInputProps = {
  value?: string;
  labels?: Partial<PasswordInputLabels>;
};
