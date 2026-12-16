import { foldForSearch, matchesSearch } from "./i18n/format.ts";
import { slug } from "./scroll-spy.ts";
import { blockWords, type RichBlock } from "./rich-blocks.ts";

export type FaqEntry = { id: string; topic: string; q: string; blocks: RichBlock[] };

export type FaqPageIntro = {
  reviewed: string;
  title: [string, string];
  lede?: string;
  close: {
    title: string;
    line?: string;
    primary?: { label: string; href: string };
    secondary?: { label: string; href: string };
  };
};

export type FaqPageData = { intro: FaqPageIntro; entries: FaqEntry[] };

export type FaqTopic = { topic: string; id: string; items: FaqEntry[] };

export const faqWords = (e: FaqEntry): string => foldForSearch(`${e.q} ${e.topic} ${blockWords(e.blocks)}`);

export const faqNeedle = (query: string): string => foldForSearch(query);

export function faqMatches(entries: readonly FaqEntry[], query: string): FaqEntry[] {
  return entries.filter((e) => matchesSearch(`${e.q} ${e.topic} ${blockWords(e.blocks)}`, query));
}

export function faqTopics(entries: readonly FaqEntry[]): FaqTopic[] {
  return [...new Set(entries.map((e) => e.topic))].map((topic) => ({
    topic,
    id: `faq-${slug(topic)}`,
    items: entries.filter((e) => e.topic === topic),
  }));
}

export const faqNumber = (entries: readonly FaqEntry[], id: string): number =>
  entries.findIndex((e) => e.id === id) + 1;

export interface FaqCountWords {
  showing: (shown: number, total: number) => string;
  total: (questions: number, topics: number) => string;
}

const ENGLISH_COUNT: FaqCountWords = {
  showing: (shown, total) => `${shown} of ${total} questions`,
  total: (questions, topics) => `${questions} questions · ${topics} topics`,
};

export function faqCount(
  entries: readonly FaqEntry[],
  shown: number,
  query: string,
  words: FaqCountWords = ENGLISH_COUNT,
): string {
  return faqNeedle(query)
    ? words.showing(shown, entries.length)
    : words.total(entries.length, new Set(entries.map((e) => e.topic)).size);
}
