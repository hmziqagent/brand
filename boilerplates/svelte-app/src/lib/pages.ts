import {
  standardContactPage,
  standardFaqIntro,
  standardLegalDocs,
  standardNotFoundPage,
  type StandardPagesInput,
} from "@hmziqrs/brand-core/pages";
import { pagesMessages } from "$brand/pages.js";
import site from "./site.ts";

export const LEGAL_UPDATED = "2026-12-16";

function socialHref(platform: string): string | undefined {
  return site.socials.find((social) => social.platform === platform)?.href;
}

export const pagesInput: StandardPagesInput = {
  siteName: site.name,
  siteUrl: site.url,
  updated: LEGAL_UPDATED,
  contactEmail: site.contactEmail,
  githubUrl: site.github,
  newsletter: Boolean(site.newsletter),
  socials: {
    email: site.contactEmail,
    githubHref: socialHref("github") ?? site.github,
    xHref: socialHref("x"),
    linkedinHref: socialHref("linkedin"),
  },
};

export function legalDocs(): ReturnType<typeof standardLegalDocs> {
  return standardLegalDocs(pagesInput, pagesMessages);
}

export function contactPage(): ReturnType<typeof standardContactPage> {
  return standardContactPage(pagesInput, pagesMessages);
}

export function notFoundPage(): ReturnType<typeof standardNotFoundPage> {
  return standardNotFoundPage(pagesInput, pagesMessages, {
    pages: site.nav.flatMap((item) =>
      "href" in item && item.href ? [{ title: item.label, dek: "", meta: "", href: item.href }] : [],
    ),
  });
}

export function faqIntro(): ReturnType<typeof standardFaqIntro> {
  return standardFaqIntro(pagesInput, pagesMessages, "2026-10-31");
}
