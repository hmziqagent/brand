import { standardLegalDocs } from "@hmziqrs/brand-core/pages";
import { toLegalDocument, type LegalDocument } from "@hmziqrs/brand-core/legal-page";
import { pagesMessages } from "#brand/pages.ts";
import site from "../site.ts";
import { links } from "../lib/links";

const updated = "2026-12-16";

export function legalDocs(): ReturnType<typeof standardLegalDocs> {
  return standardLegalDocs(
    {
      siteName: site.name,
      siteUrl: site.url,
      updated,
      contactEmail: site.contactEmail,
      githubUrl: links.github,
      newsletter: false,
    },
    pagesMessages,
  );
}

function docAt(index: number): LegalDocument {
  const doc = legalDocs()[index];
  if (!doc) throw new Error("standardLegalDocs must return the privacy and terms documents");
  return toLegalDocument(doc);
}

export function privacy(): LegalDocument {
  return docAt(0);
}

export function terms(): LegalDocument {
  return docAt(1);
}
