import type { LegalDocument } from "@hmziqrs/brand-core/legal-page";
import { links } from "../lib/links";

const updated = "2026-12-16";
const issues = `${links.github}/issues`;

export const privacy: LegalDocument = {
  id: "privacy",
  title: "Privacy Policy.",
  accent: "Policy.",
  updated,
  lede: "This site is read-only. It does not offer account creation, user logins, paid memberships, or comment systems. It uses Firebase Analytics to understand overall traffic and general usage patterns.",
  sections: [
    {
      id: "collect",
      title: "What this site collects",
      blocks: [
        [
          "p",
          "The site uses Firebase Analytics to understand overall traffic and general usage patterns. Depending on Google's analytics processing, that may include information such as browser type, device category, approximate location, referring source, page views, and interaction events.",
        ],
      ],
    },
    {
      id: "not-collect",
      title: "What this site does not collect",
      blocks: [
        [
          "p",
          "This site is not designed around user accounts or sales funnels. It does not offer sign-in or account creation, and it does not maintain authentication records or profile dashboards for visitors. It does not run a newsletter or comment system.",
        ],
      ],
    },
    {
      id: "analytics",
      title: "How analytics data is used",
      blocks: [
        [
          "p",
          "Analytics information is used to understand how the site is read and to improve content, performance, and navigation. It is not used to build visitor profiles or to sell access to visitor data.",
        ],
      ],
    },
    {
      id: "third-party",
      title: "Third-party processing",
      blocks: [
        [
          "p",
          "Firebase Analytics is operated by Google, and its processing is subject to Google's own terms and privacy documentation. Normal hosting, caching, and delivery infrastructure may also process technical request data as part of serving the site. See [Firebase Privacy](https://firebase.google.com/support/privacy).",
        ],
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [
        [
          "p",
          `If you have a privacy-related question about hmziq brand, email [hmziqrs@gmail.com](mailto:hmziqrs@gmail.com) or open an [issue on GitHub](${issues}). Material changes to this page may be reflected here by updating the effective date.`,
        ],
      ],
    },
  ],
};

export const terms: LegalDocument = {
  id: "terms",
  title: "Terms of Service.",
  accent: "Service.",
  updated,
  lede: "This site publishes documentation, guides, design assets, and references for the hmziq brand and kit for general informational purposes. The content is provided in good faith, but it may change over time and is offered without any warranty of completeness, accuracy, availability, or fitness for a particular purpose.",
  sections: [
    {
      id: "permitted-use",
      title: "Permitted use",
      blocks: [
        [
          "p",
          "You may read the site, reference it, and share links to its pages. Reasonable quotation with proper attribution is generally acceptable. If a specific post or asset includes a separate license, that license controls its use.",
        ],
      ],
    },
    {
      id: "ownership",
      title: "Content ownership",
      blocks: [
        [
          "p",
          "Unless otherwise stated, original writing and site materials remain the property of the site owner. Reuse beyond normal quotation, citation, or linking should be done with permission.",
        ],
      ],
    },
    {
      id: "external-links",
      title: "External links",
      blocks: [
        [
          "p",
          "The site may link to third-party websites, tools, or references. Those resources are not controlled by this site and are governed by their own terms, policies, and availability.",
        ],
      ],
    },
    {
      id: "conduct",
      title: "Acceptable conduct",
      blocks: [
        [
          "p",
          "You agree not to misuse the site, attempt unauthorized access, interfere with its infrastructure, or use the site in a way that could disrupt service for others.",
        ],
      ],
    },
    {
      id: "liability",
      title: "Liability",
      blocks: [
        [
          "p",
          "To the fullest extent permitted by applicable law, this site is provided on an as-is basis. The site owner is not liable for losses, interruptions, or decisions made in reliance on the content published here.",
        ],
      ],
    },
  ],
};
