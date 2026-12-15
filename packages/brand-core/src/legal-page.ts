import { slug, slugs } from "./scroll-spy.ts";
import type { RichBlock } from "./rich-blocks.ts";
import type { DateInput, Link, TocItem } from "./vocabulary.ts";

export type LegalDoc = {
  id: string;
  tab: string;
  title: [string, string];
  updated: string;
  short: string;
  sections: { id: string; title: string; blocks: RichBlock[] }[];
  other: string;
  history: string;
  close: { label: string; href: string };
  ask: string;
};

export const legalIds = (doc: LegalDoc): { id: string; label: string }[] => {
  const ids = slugs(doc.sections.map((s) => s.title));
  return doc.sections.map((s, i) => ({ id: `${doc.id}-${ids[i]}`, label: s.title }));
};

export function legalOther(docs: readonly LegalDoc[], id: string): LegalDoc {
  const i = docs.findIndex((d) => d.id === id);
  const other = docs[(i + 1) % docs.length];
  if (!other) throw new Error("legalOther requires at least one document");
  return other;
}

export type LegalDocumentSection = { id?: string; title: string; blocks: readonly RichBlock[] };

export type LegalDocument = {
  id?: string;
  title: string;
  accent?: string;
  updated: DateInput;
  lede?: string;
  preamble?: readonly RichBlock[];
  sections: readonly LegalDocumentSection[];
  history?: string;
  ask?: string;
  close?: Link;
};

export const legalSectionId = (doc: Pick<LegalDocument, "id">, section: LegalDocumentSection, index = 0): string => {
  const own = [section.id, slug(section.title)].find(Boolean) ?? `section-${index + 1}`;
  return doc.id ? `${doc.id}-${own}` : own;
};

export const legalSectionIds = (doc: Pick<LegalDocument, "id" | "sections">): string[] => {
  const fallback = slugs(doc.sections.map((s) => s.title));
  const seen = new Set<string>();
  return doc.sections.map((s, i) => {
    let own = [s.id, fallback[i]].find(Boolean) ?? `section-${i + 1}`;
    if (seen.has(own)) own = `section-${i + 1}`;
    seen.add(own);
    return doc.id ? `${doc.id}-${own}` : own;
  });
};

export const legalContents = (doc: LegalDocument): TocItem[] => {
  const ids = legalSectionIds(doc);
  return doc.sections.map((s, i) => ({ id: ids[i] ?? "", label: s.title }));
};

export function toLegalDocument(doc: LegalDoc): LegalDocument {
  const [title, accent] = doc.title;
  const ids = slugs(doc.sections.map((s) => s.title));
  return {
    id: doc.id,
    title: title.trim(),
    accent: accent.trim() || undefined,
    updated: doc.updated,
    lede: doc.short || undefined,
    sections: doc.sections.map((s, i) => ({ id: ids[i], title: s.title, blocks: s.blocks })),
    history: doc.history || undefined,
    ask: doc.ask || undefined,
    close: doc.close?.href ? { label: doc.close.label, href: doc.close.href } : undefined,
  };
}
