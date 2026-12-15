import type { RichBlock } from "./rich-blocks.ts";

export type FaqDocumentEntry = {
  id: string;
  q: string;
  a?: string;
  blocks?: readonly RichBlock[];
};

export type FaqDocumentData = {
  title: string;
  accent?: string;
  entries: readonly FaqDocumentEntry[];
  closing?: readonly RichBlock[];
};

export const faqDocumentClasses = {
  stack: "flex flex-col gap-8 max-w-[46rem]",
  answer: "text-body text-muted-foreground",
} as const;
