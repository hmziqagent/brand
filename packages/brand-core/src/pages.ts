import type { ContactMethod, ContactPageData } from "./contact-page.ts";
import type { FaqPageIntro } from "./faq-search.ts";
import type { LegalDoc } from "./legal-page.ts";
import type { NotFoundPageData } from "./not-found-page.ts";

export type PagesMessages = {
  privacyTab: () => string;
  privacyTitleA: () => string;
  privacyTitleB: () => string;
  privacyShort: (input: { siteName: string }) => string;
  privacyOther: () => string;
  privacyCloseLabel: () => string;
  privacyScopeTitle: () => string;
  privacyScopeBody: (input: { siteName: string; siteUrl: string }) => string;
  privacyCollectTitle: () => string;
  privacyCollectIntro: (input: { siteName: string }) => string;
  privacyCollectItem1: () => string;
  privacyCollectItem2: () => string;
  privacyCollectItem3: () => string;
  privacyCollectItem4: () => string;
  privacyCollectItem5: () => string;
  privacyNotCollectTitle: () => string;
  privacyNotCollectIntro: (input: { siteName: string }) => string;
  privacyNotCollectItem1: () => string;
  privacyNotCollectItem2: () => string;
  privacyNotCollectItem3: () => string;
  privacyNotCollectItem4: () => string;
  privacyNewsletterTitle: () => string;
  privacyNewsletterBody: (input: { siteName: string }) => string;
  privacyStorageTitle: () => string;
  privacyStorageBody: (input: { siteName: string; siteUrl: string }) => string;
  privacyStorageCookies: (input: { siteName: string }) => string;
  privacyAnalyticsTitle: () => string;
  privacyAnalyticsBody: (input: { siteName: string }) => string;
  privacyThirdPartyTitle: () => string;
  privacyThirdPartyBody: () => string;
  privacyChoicesTitle: () => string;
  privacyChoicesItem1: () => string;
  privacyChoicesItem2: () => string;
  privacyChoicesItem3: () => string;
  privacyContactTitle: () => string;
  privacyContactBody: (input: { siteName: string; contactEmail: string; issuesUrl: string }) => string;
  termsTab: () => string;
  termsTitleA: () => string;
  termsTitleB: () => string;
  termsShort: (input: { siteName: string }) => string;
  termsOther: () => string;
  termsCloseLabel: () => string;
  termsAcceptanceTitle: () => string;
  termsAcceptanceBody: (input: { siteName: string }) => string;
  termsPermittedUseTitle: () => string;
  termsPermittedUseBody: (input: { siteName: string }) => string;
  termsOwnershipTitle: () => string;
  termsOwnershipBody: (input: { siteName: string }) => string;
  termsSoftwareTitle: () => string;
  termsSoftwareIntro: (input: { siteName: string }) => string;
  termsSoftwareItem1: () => string;
  termsSoftwareItem2: () => string;
  termsSoftwareItem3: () => string;
  termsExternalLinksTitle: () => string;
  termsExternalLinksBody: (input: { siteName: string }) => string;
  termsConductTitle: () => string;
  termsConductBody: (input: { siteName: string }) => string;
  termsNoWarrantyTitle: () => string;
  termsNoWarrantyCapsLabel: () => string;
  termsNoWarrantyCapsText: () => string;
  termsNoWarrantyBody: (input: { siteName: string }) => string;
  termsLiabilityTitle: () => string;
  termsLiabilityBody: (input: { siteName: string }) => string;
  termsContactTitle: () => string;
  termsContactBody: (input: { contactEmail: string; issuesUrl: string }) => string;
  contactTitle: () => string;
  contactTitleAccent: () => string;
  contactLede: (input: { siteName: string }) => string;
  contactRepliesNote: () => string;
  contactEmailLabel: () => string;
  contactEmailSummary: () => string;
  contactGithubLabel: () => string;
  contactGithubSummary: () => string;
  contactXLabel: () => string;
  contactXSummary: () => string;
  contactLinkedinLabel: () => string;
  contactLinkedinSummary: () => string;
  contactWebsiteLabel: () => string;
  contactWebsiteSummary: () => string;
  faqTitleA: () => string;
  faqTitleB: () => string;
  faqCloseTitle: () => string;
  faqClosePrimary: () => string;
  faqCloseSecondary: () => string;
  notFoundTitle: () => string;
  notFoundLede: () => string;
  notFoundHomeLabel: () => string;
  notFoundDocsLabel: () => string;
  notFoundHint: () => string;
  notFoundErrorTitle: () => string;
};

export type StandardContactChannelId = "email" | "github" | "x" | "linkedin" | "website";

export type StandardSocials = {
  email?: string;
  githubHref?: string;
  xHref?: string;
  linkedinHref?: string;
  websiteHref?: string;
};

export type StandardLegalExtraSection = LegalDoc["sections"][number];

export type StandardContactChannel = ContactMethod & { summary: string };

export type StandardContactPageData = Omit<ContactPageData, "channels"> & {
  channels: readonly StandardContactChannel[];
};

export type StandardPagesInput = {
  siteName: string;
  siteUrl: string;
  updated: string;
  contactEmail?: string;
  githubUrl?: string;
  newsletter?: boolean;
  socials?: StandardSocials;
  contactChannelOrder?: readonly StandardContactChannelId[];
  privacyExtra?: readonly StandardLegalExtraSection[];
  termsExtra?: readonly StandardLegalExtraSection[];
};

const CONTACT_CHANNEL_ORDER: readonly StandardContactChannelId[] = ["email", "github", "x", "linkedin", "website"];

const trimTrailingSlashes = (value: string): string => value.replace(/\/+$/, "");

const hrefOf = (value: string | undefined): string => value?.trim() ?? "";

const siteHostOf = (siteUrl: string): string | undefined => {
  try {
    return new URL(siteUrl).host || undefined;
  } catch {
    return undefined;
  }
};

const emailOf = (input: StandardPagesInput): string =>
  (input.contactEmail ?? input.socials?.email ?? "")
    .trim()
    .replace(/^mailto:/i, "")
    .split("?")[0]
    ?.trim() ?? "";

const issuesUrlOf = (input: StandardPagesInput): string => {
  const githubUrl = input.githubUrl?.trim();
  return githubUrl ? `${trimTrailingSlashes(githubUrl)}/issues` : "";
};

const channelValue = (id: StandardContactChannelId, href: string): string => {
  const trimmed = href.trim();
  try {
    const url = new URL(trimmed);
    const path = url.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    if (id === "website") return `${url.host}${path ? `/${path}` : ""}`;
    if (id === "x") return path ? `@${path.split("/")[0]}` : url.host;
    return path || url.host;
  } catch {
    const bare = trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/+$/, "");
    return id === "x" && bare && !bare.startsWith("@") ? `@${bare}` : bare;
  }
};

type LegalContext = {
  siteName: string;
  siteUrl: string;
  contactEmail: string;
  issuesUrl: string;
  githubUrl: string;
};

type LegalSection = LegalDoc["sections"][number];
type LegalBlocks = LegalSection["blocks"];

const legalContextOf = (input: StandardPagesInput): LegalContext => ({
  siteName: input.siteName,
  siteUrl: trimTrailingSlashes(input.siteUrl.trim()),
  contactEmail: emailOf(input),
  issuesUrl: issuesUrlOf(input),
  githubUrl: input.githubUrl?.trim() ? trimTrailingSlashes(input.githubUrl.trim()) : "",
});

const legalSection = (id: string, title: string, blocks: LegalBlocks): LegalSection => ({ id, title, blocks });

const legalTextSection = (id: string, title: string, body: string): LegalSection =>
  legalSection(id, title, [["p", body]]);

const legalListSection = (id: string, title: string, items: readonly string[]): LegalSection =>
  legalSection(id, title, [["ul", [...items]]]);

function privacyOpeningSections(ctx: LegalContext, m: PagesMessages): LegalSection[] {
  return [
    legalTextSection(
      "scope",
      m.privacyScopeTitle(),
      m.privacyScopeBody({ siteName: ctx.siteName, siteUrl: ctx.siteUrl }),
    ),
    legalSection("collect", m.privacyCollectTitle(), [
      ["p", m.privacyCollectIntro({ siteName: ctx.siteName })],
      [
        "ul",
        [
          m.privacyCollectItem1(),
          m.privacyCollectItem2(),
          m.privacyCollectItem3(),
          m.privacyCollectItem4(),
          m.privacyCollectItem5(),
        ],
      ],
    ]),
    legalSection("not-collect", m.privacyNotCollectTitle(), [
      ["p", m.privacyNotCollectIntro({ siteName: ctx.siteName })],
      [
        "ul",
        [
          m.privacyNotCollectItem1(),
          m.privacyNotCollectItem2(),
          m.privacyNotCollectItem3(),
          m.privacyNotCollectItem4(),
        ],
      ],
    ]),
  ];
}

function privacyClosingSections(input: StandardPagesInput, ctx: LegalContext, m: PagesMessages): LegalSection[] {
  return [
    legalSection("storage", m.privacyStorageTitle(), [
      ["p", m.privacyStorageBody({ siteName: ctx.siteName, siteUrl: ctx.siteUrl })],
      ["p", m.privacyStorageCookies({ siteName: ctx.siteName })],
    ]),
    legalTextSection("analytics", m.privacyAnalyticsTitle(), m.privacyAnalyticsBody({ siteName: ctx.siteName })),
    legalTextSection("third-party", m.privacyThirdPartyTitle(), m.privacyThirdPartyBody()),
    legalListSection("choices", m.privacyChoicesTitle(), [
      m.privacyChoicesItem1(),
      m.privacyChoicesItem2(),
      m.privacyChoicesItem3(),
    ]),
    ...(input.privacyExtra ?? []),
    legalTextSection(
      "contact",
      m.privacyContactTitle(),
      m.privacyContactBody({ siteName: ctx.siteName, contactEmail: ctx.contactEmail, issuesUrl: ctx.issuesUrl }),
    ),
  ];
}

function termsSections(input: StandardPagesInput, ctx: LegalContext, m: PagesMessages): LegalSection[] {
  return [
    legalTextSection("acceptance", m.termsAcceptanceTitle(), m.termsAcceptanceBody({ siteName: ctx.siteName })),
    legalTextSection("permitted-use", m.termsPermittedUseTitle(), m.termsPermittedUseBody({ siteName: ctx.siteName })),
    legalTextSection("ownership", m.termsOwnershipTitle(), m.termsOwnershipBody({ siteName: ctx.siteName })),
    legalSection("software", m.termsSoftwareTitle(), [
      ["p", m.termsSoftwareIntro({ siteName: ctx.siteName })],
      ["ul", [m.termsSoftwareItem1(), m.termsSoftwareItem2(), m.termsSoftwareItem3()]],
    ]),
    legalTextSection(
      "external-links",
      m.termsExternalLinksTitle(),
      m.termsExternalLinksBody({ siteName: ctx.siteName }),
    ),
    legalTextSection("conduct", m.termsConductTitle(), m.termsConductBody({ siteName: ctx.siteName })),
    legalSection("no-warranty", m.termsNoWarrantyTitle(), [
      ["caps", m.termsNoWarrantyCapsLabel(), m.termsNoWarrantyCapsText()],
      ["p", m.termsNoWarrantyBody({ siteName: ctx.siteName })],
    ]),
    legalTextSection("liability", m.termsLiabilityTitle(), m.termsLiabilityBody({ siteName: ctx.siteName })),
    ...(input.termsExtra ?? []),
    legalTextSection(
      "contact",
      m.termsContactTitle(),
      m.termsContactBody({ contactEmail: ctx.contactEmail, issuesUrl: ctx.issuesUrl }),
    ),
  ];
}

export function standardLegalDocs(input: StandardPagesInput, m: PagesMessages): LegalDoc[] {
  const ctx = legalContextOf(input);
  const newsletter: LegalSection[] = input.newsletter
    ? [legalTextSection("newsletter", m.privacyNewsletterTitle(), m.privacyNewsletterBody({ siteName: ctx.siteName }))]
    : [];
  return [
    {
      id: "privacy",
      tab: m.privacyTab(),
      title: [m.privacyTitleA(), m.privacyTitleB()],
      updated: input.updated,
      short: m.privacyShort({ siteName: ctx.siteName }),
      sections: [...privacyOpeningSections(ctx, m), ...newsletter, ...privacyClosingSections(input, ctx, m)],
      other: m.privacyOther(),
      history: ctx.issuesUrl,
      close: { label: m.privacyCloseLabel(), href: ctx.issuesUrl },
    },
    {
      id: "terms",
      tab: m.termsTab(),
      title: [m.termsTitleA(), m.termsTitleB()],
      updated: input.updated,
      short: m.termsShort({ siteName: ctx.siteName }),
      sections: termsSections(input, ctx, m),
      other: m.termsOther(),
      history: ctx.issuesUrl,
      close: { label: m.termsCloseLabel(), href: ctx.githubUrl },
    },
  ];
}

function contactChannelMap(
  input: StandardPagesInput,
  m: PagesMessages,
): Map<StandardContactChannelId, StandardContactChannel> {
  const email = emailOf(input);
  const githubHref = hrefOf(input.socials?.githubHref) || hrefOf(input.githubUrl);
  const xHref = hrefOf(input.socials?.xHref);
  const linkedinHref = hrefOf(input.socials?.linkedinHref);
  const websiteHref = hrefOf(input.socials?.websiteHref);
  const specs: readonly {
    id: StandardContactChannelId;
    href: string;
    build: () => StandardContactChannel;
  }[] = [
    {
      id: "email",
      href: email,
      build: () => ({
        name: m.contactEmailLabel(),
        href: `mailto:${email}`,
        value: email,
        platform: "mail",
        copyText: email,
        summary: m.contactEmailSummary(),
      }),
    },
    {
      id: "github",
      href: githubHref,
      build: () => ({
        name: m.contactGithubLabel(),
        href: githubHref,
        value: channelValue("github", githubHref),
        platform: "github",
        external: true,
        summary: m.contactGithubSummary(),
      }),
    },
    {
      id: "x",
      href: xHref,
      build: () => ({
        name: m.contactXLabel(),
        href: xHref,
        value: channelValue("x", xHref),
        platform: "x",
        external: true,
        summary: m.contactXSummary(),
      }),
    },
    {
      id: "linkedin",
      href: linkedinHref,
      build: () => ({
        name: m.contactLinkedinLabel(),
        href: linkedinHref,
        value: channelValue("linkedin", linkedinHref),
        platform: "linkedin",
        external: true,
        summary: m.contactLinkedinSummary(),
      }),
    },
    {
      id: "website",
      href: websiteHref,
      build: () => ({
        name: m.contactWebsiteLabel(),
        href: websiteHref,
        value: channelValue("website", websiteHref),
        platform: "link",
        external: true,
        summary: m.contactWebsiteSummary(),
      }),
    },
  ];
  return new Map(specs.flatMap((spec) => (spec.href ? [[spec.id, spec.build()] as const] : [])));
}
export function standardContactPage(input: StandardPagesInput, m: PagesMessages): StandardContactPageData {
  const byId = contactChannelMap(input, m);
  const order = [...new Set([...(input.contactChannelOrder ?? []), ...CONTACT_CHANNEL_ORDER])];
  const channels = order.flatMap((id) => {
    const channel = byId.get(id);
    return channel ? [channel] : [];
  });
  return {
    title: m.contactTitle(),
    accent: m.contactTitleAccent(),
    paragraphs: [m.contactLede({ siteName: input.siteName }), m.contactRepliesNote()],
    channels: channels.map((channel, i) => (i === 0 ? { ...channel, primary: true } : channel)),
  };
}
export function standardNotFoundPage(
  input: StandardPagesInput,
  m: PagesMessages,
  next?: NotFoundPageData["next"],
): NotFoundPageData {
  const host = siteHostOf(input.siteUrl);
  return {
    status: m.notFoundErrorTitle(),
    ...(host ? { host } : {}),
    title: m.notFoundTitle(),
    lede: m.notFoundLede(),
    home: { label: m.notFoundHomeLabel(), href: "/" },
    docs: { label: m.notFoundDocsLabel(), href: "/docs" },
    hint: m.notFoundHint(),
    ...(next ? { next } : {}),
  };
}

export function standardFaqIntro(input: StandardPagesInput, m: PagesMessages, reviewed: string): FaqPageIntro {
  const issuesUrl = issuesUrlOf(input);
  const siteUrl = trimTrailingSlashes(input.siteUrl.trim());
  return {
    reviewed,
    title: [m.faqTitleA(), m.faqTitleB()],
    close: {
      title: m.faqCloseTitle(),
      ...(issuesUrl ? { primary: { label: m.faqClosePrimary(), href: issuesUrl } } : {}),
      secondary: { label: m.faqCloseSecondary(), href: `${siteUrl}/docs` },
    },
  };
}
