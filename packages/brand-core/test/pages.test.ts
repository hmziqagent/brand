import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  standardContactPage,
  standardFaqIntro,
  standardLegalDocs,
  standardNotFoundPage,
  type PagesMessages,
  type StandardPagesInput,
} from "../src/pages";

const make =
  (name: string) =>
  (input?: Record<string, string>): string =>
    input
      ? `${name}(${Object.entries(input)
          .map(([key, value]) => `${key}=${value}`)
          .join(",")})`
      : name;

const messages: PagesMessages = {
  privacyTab: make("privacyTab"),
  privacyTitleA: make("privacyTitleA"),
  privacyTitleB: make("privacyTitleB"),
  privacyShort: make("privacyShort"),
  privacyOther: make("privacyOther"),
  privacyCloseLabel: make("privacyCloseLabel"),
  privacyScopeTitle: make("privacyScopeTitle"),
  privacyScopeBody: make("privacyScopeBody"),
  privacyCollectTitle: make("privacyCollectTitle"),
  privacyCollectIntro: make("privacyCollectIntro"),
  privacyCollectItem1: make("privacyCollectItem1"),
  privacyCollectItem2: make("privacyCollectItem2"),
  privacyCollectItem3: make("privacyCollectItem3"),
  privacyCollectItem4: make("privacyCollectItem4"),
  privacyCollectItem5: make("privacyCollectItem5"),
  privacyNotCollectTitle: make("privacyNotCollectTitle"),
  privacyNotCollectIntro: make("privacyNotCollectIntro"),
  privacyNotCollectItem1: make("privacyNotCollectItem1"),
  privacyNotCollectItem2: make("privacyNotCollectItem2"),
  privacyNotCollectItem3: make("privacyNotCollectItem3"),
  privacyNotCollectItem4: make("privacyNotCollectItem4"),
  privacyNewsletterTitle: make("privacyNewsletterTitle"),
  privacyNewsletterBody: make("privacyNewsletterBody"),
  privacyStorageTitle: make("privacyStorageTitle"),
  privacyStorageBody: make("privacyStorageBody"),
  privacyStorageCookies: make("privacyStorageCookies"),
  privacyAnalyticsTitle: make("privacyAnalyticsTitle"),
  privacyAnalyticsBody: make("privacyAnalyticsBody"),
  privacyThirdPartyTitle: make("privacyThirdPartyTitle"),
  privacyThirdPartyBody: make("privacyThirdPartyBody"),
  privacyChoicesTitle: make("privacyChoicesTitle"),
  privacyChoicesItem1: make("privacyChoicesItem1"),
  privacyChoicesItem2: make("privacyChoicesItem2"),
  privacyChoicesItem3: make("privacyChoicesItem3"),
  privacyContactTitle: make("privacyContactTitle"),
  privacyContactBody: make("privacyContactBody"),
  termsTab: make("termsTab"),
  termsTitleA: make("termsTitleA"),
  termsTitleB: make("termsTitleB"),
  termsShort: make("termsShort"),
  termsOther: make("termsOther"),
  termsCloseLabel: make("termsCloseLabel"),
  termsAcceptanceTitle: make("termsAcceptanceTitle"),
  termsAcceptanceBody: make("termsAcceptanceBody"),
  termsPermittedUseTitle: make("termsPermittedUseTitle"),
  termsPermittedUseBody: make("termsPermittedUseBody"),
  termsOwnershipTitle: make("termsOwnershipTitle"),
  termsOwnershipBody: make("termsOwnershipBody"),
  termsSoftwareTitle: make("termsSoftwareTitle"),
  termsSoftwareIntro: make("termsSoftwareIntro"),
  termsSoftwareItem1: make("termsSoftwareItem1"),
  termsSoftwareItem2: make("termsSoftwareItem2"),
  termsSoftwareItem3: make("termsSoftwareItem3"),
  termsExternalLinksTitle: make("termsExternalLinksTitle"),
  termsExternalLinksBody: make("termsExternalLinksBody"),
  termsConductTitle: make("termsConductTitle"),
  termsConductBody: make("termsConductBody"),
  termsNoWarrantyTitle: make("termsNoWarrantyTitle"),
  termsNoWarrantyCapsLabel: make("termsNoWarrantyCapsLabel"),
  termsNoWarrantyCapsText: make("termsNoWarrantyCapsText"),
  termsNoWarrantyBody: make("termsNoWarrantyBody"),
  termsLiabilityTitle: make("termsLiabilityTitle"),
  termsLiabilityBody: make("termsLiabilityBody"),
  termsContactTitle: make("termsContactTitle"),
  termsContactBody: make("termsContactBody"),
  contactTitle: make("contactTitle"),
  contactTitleAccent: make("contactTitleAccent"),
  contactLede: make("contactLede"),
  contactRepliesNote: make("contactRepliesNote"),
  contactEmailLabel: make("contactEmailLabel"),
  contactEmailSummary: make("contactEmailSummary"),
  contactGithubLabel: make("contactGithubLabel"),
  contactGithubSummary: make("contactGithubSummary"),
  contactXLabel: make("contactXLabel"),
  contactXSummary: make("contactXSummary"),
  contactLinkedinLabel: make("contactLinkedinLabel"),
  contactLinkedinSummary: make("contactLinkedinSummary"),
  contactWebsiteLabel: make("contactWebsiteLabel"),
  contactWebsiteSummary: make("contactWebsiteSummary"),
  faqTitleA: make("faqTitleA"),
  faqTitleB: make("faqTitleB"),
  faqCloseTitle: make("faqCloseTitle"),
  faqClosePrimary: make("faqClosePrimary"),
  faqCloseSecondary: make("faqCloseSecondary"),
  notFoundTitle: make("notFoundTitle"),
  notFoundLede: make("notFoundLede"),
  notFoundHomeLabel: make("notFoundHomeLabel"),
  notFoundDocsLabel: make("notFoundDocsLabel"),
  notFoundHint: make("notFoundHint"),
  notFoundErrorTitle: make("notFoundErrorTitle"),
};

const base: StandardPagesInput = {
  siteName: "Example",
  siteUrl: "https://example.com/",
  updated: "2026-12-16",
  contactEmail: "hello@example.com",
  githubUrl: "https://github.com/example/site/",
};

type VariantMessage = { selectors: string[]; match: Record<string, string> };

const variantList = (value: unknown): VariantMessage[] | undefined =>
  Array.isArray(value) &&
  value.every(
    (item): item is VariantMessage =>
      typeof item === "object" &&
      item !== null &&
      Array.isArray((item as VariantMessage).selectors) &&
      typeof (item as VariantMessage).match === "object" &&
      (item as VariantMessage).match !== null &&
      !Array.isArray((item as VariantMessage).match),
  )
    ? value
    : undefined;

const messageTexts = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  const variants = variantList(value);
  return variants ? variants.flatMap((variant) => Object.values(variant.match)) : [];
};

const placeholders = (value: unknown): string[] =>
  [
    ...new Set(
      messageTexts(value).flatMap((text) => [...text.matchAll(/\{([^{}]+)\}/g)].map((match) => match[1] ?? "")),
    ),
  ].sort();

const readPack = (locale: string): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL(`../messages/pages/${locale}.json`, import.meta.url), "utf8")) as Record<
    string,
    unknown
  >;

describe("standard legal docs", () => {
  it("builds privacy and terms with stable section ids and derived issue links", () => {
    const [privacy, terms] = standardLegalDocs(base, messages);
    expect(privacy?.id).toBe("privacy");
    expect(privacy?.tab).toBe("privacyTab");
    expect(privacy?.title).toEqual(["privacyTitleA", "privacyTitleB"]);
    expect(privacy?.updated).toBe("2026-12-16");
    expect(privacy?.short).toBe("privacyShort(siteName=Example)");
    expect(privacy?.other).toBe("privacyOther");
    expect(privacy?.history).toBe("https://github.com/example/site/issues");
    expect(privacy?.close).toEqual({ label: "privacyCloseLabel", href: "https://github.com/example/site/issues" });
    expect(privacy?.sections.map((section) => section.id)).toEqual([
      "scope",
      "collect",
      "not-collect",
      "storage",
      "analytics",
      "third-party",
      "choices",
      "contact",
    ]);
    expect(terms?.id).toBe("terms");
    expect(terms?.title).toEqual(["termsTitleA", "termsTitleB"]);
    expect(terms?.close).toEqual({ label: "termsCloseLabel", href: "https://github.com/example/site" });
    expect(terms?.sections.map((section) => section.id)).toEqual([
      "acceptance",
      "permitted-use",
      "ownership",
      "software",
      "external-links",
      "conduct",
      "no-warranty",
      "liability",
      "contact",
    ]);
  });

  it("passes site, email, and issue placeholders to the bodies that use them", () => {
    const [privacy, terms] = standardLegalDocs(base, messages);
    expect(privacy?.sections[0]?.blocks).toEqual([
      ["p", "privacyScopeBody(siteName=Example,siteUrl=https://example.com)"],
    ]);
    expect(privacy?.sections[1]?.blocks).toEqual([
      ["p", "privacyCollectIntro(siteName=Example)"],
      [
        "ul",
        [
          "privacyCollectItem1",
          "privacyCollectItem2",
          "privacyCollectItem3",
          "privacyCollectItem4",
          "privacyCollectItem5",
        ],
      ],
    ]);
    expect(privacy?.sections.at(-1)?.blocks).toEqual([
      [
        "p",
        "privacyContactBody(siteName=Example,contactEmail=hello@example.com,issuesUrl=https://github.com/example/site/issues)",
      ],
    ]);
    expect(terms?.sections.at(-1)?.blocks).toEqual([
      ["p", "termsContactBody(contactEmail=hello@example.com,issuesUrl=https://github.com/example/site/issues)"],
    ]);
  });

  it("builds the no-warranty caps block before its plain body", () => {
    const [, terms] = standardLegalDocs(base, messages);
    expect(terms?.sections.find((section) => section.id === "no-warranty")?.blocks).toEqual([
      ["caps", "termsNoWarrantyCapsLabel", "termsNoWarrantyCapsText"],
      ["p", "termsNoWarrantyBody(siteName=Example)"],
    ]);
  });

  it("adds the newsletter section only when the input enables it", () => {
    const [without] = standardLegalDocs(base, messages);
    const [withNewsletter] = standardLegalDocs({ ...base, newsletter: true }, messages);
    expect(without?.sections.map((section) => section.id)).not.toContain("newsletter");
    expect(withNewsletter?.sections.map((section) => section.id)).toEqual([
      "scope",
      "collect",
      "not-collect",
      "newsletter",
      "storage",
      "analytics",
      "third-party",
      "choices",
      "contact",
    ]);
    expect(withNewsletter?.sections[3]?.blocks).toEqual([["p", "privacyNewsletterBody(siteName=Example)"]]);
  });

  it("appends extra sections before contact in both documents", () => {
    const extra = [{ id: "extra", title: "Extra", blocks: [["p", "Extra body"] as const] }];
    const [privacy, terms] = standardLegalDocs({ ...base, privacyExtra: extra, termsExtra: extra }, messages);
    expect(privacy?.sections.map((section) => section.id).slice(-3)).toEqual(["choices", "extra", "contact"]);
    expect(terms?.sections.map((section) => section.id).slice(-3)).toEqual(["liability", "extra", "contact"]);
    expect(privacy?.sections.at(-2)?.blocks).toEqual([["p", "Extra body"]]);
  });
});

describe("standard contact page", () => {
  it("makes email the primary channel and derives values from social hrefs", () => {
    const page = standardContactPage(
      {
        ...base,
        socials: {
          xHref: "https://x.com/example",
          linkedinHref: "https://www.linkedin.com/in/example",
          websiteHref: "https://example.com/",
        },
      },
      messages,
    );
    expect(page.title).toBe("contactTitle");
    expect(page.accent).toBe("contactTitleAccent");
    expect(page.paragraphs).toEqual(["contactLede(siteName=Example)", "contactRepliesNote"]);
    expect(page.channels.map((channel) => [channel.platform, channel.value, channel.primary ?? false])).toEqual([
      ["mail", "hello@example.com", true],
      ["github", "example/site", false],
      ["x", "@example", false],
      ["linkedin", "in/example", false],
      ["link", "example.com", false],
    ]);
    expect(page.channels[0]).toEqual(
      expect.objectContaining({
        name: "contactEmailLabel",
        href: "mailto:hello@example.com",
        copyText: "hello@example.com",
        summary: "contactEmailSummary",
      }),
    );
    expect(page.channels[2]?.summary).toBe("contactXSummary");
  });

  it("omits channels that have no address or href", () => {
    const page = standardContactPage(
      { siteName: "Example", siteUrl: "https://example.com", updated: "2026-12-16" },
      messages,
    );
    expect(page.channels).toEqual([]);
  });

  it("falls back to the socials email and honours a channel order override", () => {
    const page = standardContactPage(
      {
        siteName: "Example",
        siteUrl: "https://example.com",
        updated: "2026-12-16",
        socials: { email: "team@example.com", xHref: "https://x.com/example" },
        contactChannelOrder: ["x", "email"],
      },
      messages,
    );
    expect(page.channels.map((channel) => channel.platform)).toEqual(["x", "mail"]);
    expect(page.channels[0]?.primary).toBe(true);
    expect(page.channels[1]?.value).toBe("team@example.com");
    expect(page.channels[1]?.primary).toBeUndefined();
  });
});

describe("standard not found and faq pages", () => {
  it("derives the not-found host from the site url and passes the next block through", () => {
    const next = {
      title: "Try one of these",
      pages: [{ title: "Docs", dek: "Start here", meta: "Docs", href: "/docs" }],
    };
    const page = standardNotFoundPage({ ...base, siteUrl: "https://example.com/somewhere/" }, messages, next);
    expect(page).toEqual({
      status: "notFoundErrorTitle",
      host: "example.com",
      title: "notFoundTitle",
      lede: "notFoundLede",
      home: { label: "notFoundHomeLabel", href: "/" },
      docs: { label: "notFoundDocsLabel", href: "/docs" },
      hint: "notFoundHint",
      next,
    });
  });

  it("leaves the host unset when the site url cannot be parsed", () => {
    const page = standardNotFoundPage({ ...base, siteUrl: "not a url" }, messages);
    expect(page.host).toBeUndefined();
  });

  it("points the faq primary action at github issues when a github url is present", () => {
    const intro = standardFaqIntro(base, messages, "2026-12-01");
    expect(intro).toEqual({
      reviewed: "2026-12-01",
      title: ["faqTitleA", "faqTitleB"],
      close: {
        title: "faqCloseTitle",
        primary: { label: "faqClosePrimary", href: "https://github.com/example/site/issues" },
        secondary: { label: "faqCloseSecondary", href: "https://example.com/docs" },
      },
    });
  });

  it("omits the faq primary action without a github url", () => {
    const intro = standardFaqIntro(
      { siteName: "Example", siteUrl: "https://example.com", updated: "2026-12-16" },
      messages,
      "2026-12-01",
    );
    expect(intro.close.primary).toBeUndefined();
    expect(intro.close.secondary).toEqual({ label: "faqCloseSecondary", href: "https://example.com/docs" });
  });
});

describe("pages message pack", () => {
  it("keeps en and ar keys and placeholder sets identical", () => {
    const en = readPack("en");
    const ar = readPack("ar");
    const enKeys = Object.keys(en)
      .filter((key) => key !== "$schema")
      .sort();
    const arKeys = Object.keys(ar)
      .filter((key) => key !== "$schema")
      .sort();
    expect(en.$schema).toBe(ar.$schema);
    expect(enKeys).toHaveLength(120);
    expect(arKeys).toEqual(enKeys);
    for (const key of enKeys) {
      const enVariants = variantList(en[key]);
      const arVariants = variantList(ar[key]);
      expect(Boolean(enVariants), key).toBe(Boolean(arVariants));
      if (!enVariants) expect(typeof en[key], key).toBe("string");
      if (!arVariants) expect(typeof ar[key], key).toBe("string");
      expect(placeholders(en[key]), key).toEqual(placeholders(ar[key]));
      if (enVariants && arVariants) {
        expect(
          arVariants.map((variant) => variant.selectors),
          key,
        ).toEqual(enVariants.map((variant) => variant.selectors));
      }
    }
    expect(en.brandkit_pages_privacy_contact_body).toContain("[{contactEmail}](mailto:{contactEmail})");
    expect(ar.brandkit_pages_privacy_contact_body).toContain("[{contactEmail}](mailto:{contactEmail})");
    expect(en.brandkit_pages_terms_contact_body).toContain("[{contactEmail}](mailto:{contactEmail})");
    expect(ar.brandkit_pages_terms_contact_body).toContain("[{contactEmail}](mailto:{contactEmail})");
  });
});
