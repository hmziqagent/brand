import type { RichBlock } from "./rich-blocks.ts";

export type AboutIcon =
  | "book"
  | "bookmark"
  | "compass"
  | "file"
  | "layers"
  | "pen"
  | "rows"
  | "heart"
  | "star"
  | "shield"
  | "globe"
  | "mail"
  | "users"
  | "zap"
  | "sparkles"
  | "lightbulb"
  | "rocket"
  | "target"
  | "briefcase"
  | "code";

export type AboutLink = {
  label: string;
  href?: string;
};

export type AboutCard = {
  id?: string;
  icon?: AboutIcon;
  title?: string;
  body?: string;
  links?: readonly AboutLink[];
};

export type AboutCardGroup = {
  id?: string;
  heading?: string;
  cols?: 2 | 3;
  note?: string;
  items: readonly AboutCard[];
};

export type AboutPrinciple = {
  title: string;
  body: string;
};

export type AboutPageData = {
  title: string;
  accent?: string;
  paragraphs: readonly string[];
  groups?: readonly AboutCardGroup[];
  principlesHeading?: string;
  principles?: readonly AboutPrinciple[];
  closing?: readonly RichBlock[];
  cta?: { title: string; line?: string; href?: string; label?: string };
};

export const aboutPageClasses = {
  stack: "flex flex-col gap-12 md:gap-16",
  section: "flex flex-col gap-6 max-w-[46rem]",
  sectionWide: "flex flex-col gap-6",
  grid2: "grid grid-cols-1 gap-3 sm:grid-cols-2",
  grid3: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
  card: "w-full gap-2",
  links: "flex flex-wrap gap-x-4 gap-y-2 text-body text-muted-foreground",
  link: "text-foreground underline underline-offset-4 transition-colors hover:text-primary",
  principles: "divide-y divide-border border-y border-border",
  principleRow: "grid gap-2 py-6 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8",
  principleTitle: "flex items-center gap-3 text-lg font-medium",
  closing: "border-t border-border pt-8 max-w-[46rem]",
} as const;
