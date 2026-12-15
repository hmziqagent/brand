export const type = {
  display: "text-display font-medium text-balance [overflow-wrap:anywhere]",
  title: "text-title font-medium text-balance [overflow-wrap:anywhere]",
  headline: "text-headline font-medium text-balance [overflow-wrap:anywhere]",
  section: "text-section font-medium text-balance",
  band: "text-title font-medium text-balance [overflow-wrap:anywhere]",
  item: "text-lg font-medium",
  lede: "text-lede text-muted-foreground max-w-prose [overflow-wrap:anywhere]",
  body: "text-body",
  small: "text-sm text-muted-foreground",
  label: "text-sm font-medium text-muted-foreground",
  number: "font-medium tabular-nums text-brand-ink",
} as const;

export type TypeRole = keyof typeof type;

export const typeSizes = ["display", "title", "headline", "section", "figure", "lede", "body", "code"] as const;

export type TypeSize = (typeof typeSizes)[number];

export const focusRing = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export const measure = "max-w-[46rem]";

export const container = { narrow: "max-w-[46rem]", default: "max-w-5xl", wide: "max-w-[82rem]" } as const;

export type ContainerSize = keyof typeof container;

export const rail = "lg:grid lg:grid-cols-[12rem_minmax(0,46rem)] lg:gap-x-16";

export const railAside = "lg:grid lg:grid-cols-[12rem_minmax(0,46rem)_minmax(0,1fr)] lg:gap-x-12";

export const signatureSize = (name: string): string =>
  `${Math.min(33, 100 / (0.52 * name.length + 0.43)).toFixed(2)}cqw`;

export const iconSize = { logo: "size-4", line: "size-4", tile: "size-5", lone: "size-5" } as const;
