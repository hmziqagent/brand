import { absoluteEntryUrl, coverSrc, type SiteEntry } from "./site-index.ts";

export type JsonLd = Record<string, unknown>;
type DateLike = Date | string;

const CONTEXT = "https://schema.org";

export interface PersonInput {
  name: string;
  url?: string;
  image?: string;
  sameAs?: readonly string[];
}

export interface OrganizationInput {
  name: string;
  url?: string;
  logo?: string;
  sameAs?: readonly string[];
}

export interface WebSiteInput {
  name: string;
  url: string;
  description?: string;
  inLanguage?: string;
  publisher?: PersonInput | OrganizationInput;
  publisherType?: "person" | "organization";
}

export interface BlogPostingInput {
  headline: string;
  url: string;
  description?: string;
  image?: string | readonly string[];
  datePublished: DateLike;
  dateModified?: DateLike;
  author?: PersonInput | readonly PersonInput[];
  publisher?: OrganizationInput | PersonInput;
  publisherType?: "person" | "organization";
  keywords?: readonly string[];
  articleSection?: string;
  inLanguage?: string;
  isPartOf?: string | PartOfInput;
}

export interface PartOfInput {
  url: string;
  name?: string;
  type?: "Blog" | "WebSite" | "CollectionPage" | "WebPage";
}

export interface ListItemInput {
  name: string;
  url: string;
}

export interface BlogInput {
  name: string;
  url: string;
  description?: string;
  image?: string;
  inLanguage?: string;
  author?: PersonInput | readonly PersonInput[];
  publisher?: PersonInput | OrganizationInput;
  publisherType?: "person" | "organization";
  isPartOf?: string | PartOfInput;
  posts?: readonly BlogPostingInput[];
}

export interface CollectionPageInput {
  name: string;
  url: string;
  description?: string;
  image?: string;
  inLanguage?: string;
  isPartOf?: string | PartOfInput;
  breadcrumb?: readonly BreadcrumbInput[];
  items?: readonly ListItemInput[];
}

export interface BreadcrumbInput {
  name: string;
  url: string;
}

const iso = (input: DateLike): string => {
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? String(input) : date.toISOString();
};

function clean(obj: JsonLd): JsonLd {
  const out: JsonLd = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    out[key] = value;
  }
  return out;
}

function personNode(input: PersonInput): JsonLd {
  return clean({
    "@type": "Person",
    name: input.name,
    url: input.url,
    image: input.image,
    sameAs: input.sameAs ? [...input.sameAs] : undefined,
  });
}

function organizationNode(input: OrganizationInput): JsonLd {
  return clean({
    "@type": "Organization",
    name: input.name,
    url: input.url,
    logo: input.logo ? { "@type": "ImageObject", url: input.logo } : undefined,
    sameAs: input.sameAs ? [...input.sameAs] : undefined,
  });
}

const partyNode = (input: PersonInput | OrganizationInput, type: "person" | "organization" = "person"): JsonLd =>
  type === "organization" ? organizationNode(input) : personNode(input);

function partOfNode(
  input: string | PartOfInput | undefined,
  type: NonNullable<PartOfInput["type"]>,
): JsonLd | undefined {
  if (input === undefined) return undefined;
  const part = typeof input === "string" ? { url: input } : input;
  return clean({ "@type": part.type ?? type, "@id": part.url, url: part.url, name: part.name });
}

function people(input: PersonInput | readonly PersonInput[] | undefined): readonly PersonInput[] {
  const list: readonly PersonInput[] = input === undefined ? [] : Array.isArray(input) ? input : [input as PersonInput];
  return list;
}

const authorNode = (input: PersonInput | readonly PersonInput[] | undefined): JsonLd | JsonLd[] => {
  const authors = people(input);
  return authors.length === 1 && authors[0] ? personNode(authors[0]) : authors.map(personNode);
};

function itemListNode(items: readonly ListItemInput[]): JsonLd {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: item.url })),
  };
}

function breadcrumbNode(items: readonly BreadcrumbInput[]): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function blogPostingNode(input: BlogPostingInput): JsonLd {
  return clean({
    "@type": "BlogPosting",
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    image: typeof input.image === "string" ? input.image : input.image ? [...input.image] : undefined,
    datePublished: iso(input.datePublished),
    dateModified: iso(input.dateModified ?? input.datePublished),
    author: authorNode(input.author),
    publisher: input.publisher ? partyNode(input.publisher, input.publisherType) : undefined,
    keywords: input.keywords?.length ? input.keywords.join(", ") : undefined,
    articleSection: input.articleSection,
    inLanguage: input.inLanguage,
    isPartOf: partOfNode(input.isPartOf, "Blog"),
  });
}

export function person(input: PersonInput): JsonLd {
  return { "@context": CONTEXT, ...personNode(input) };
}

export function organization(input: OrganizationInput): JsonLd {
  return { "@context": CONTEXT, ...organizationNode(input) };
}

export function webSite(input: WebSiteInput): JsonLd {
  return clean({
    "@context": CONTEXT,
    "@type": "WebSite",
    name: input.name,
    url: input.url,
    description: input.description,
    inLanguage: input.inLanguage,
    publisher: input.publisher ? partyNode(input.publisher, input.publisherType) : undefined,
  });
}

export function blogPosting(input: BlogPostingInput): JsonLd {
  return { "@context": CONTEXT, ...blogPostingNode(input) };
}

export function blog(input: BlogInput): JsonLd {
  return clean({
    "@context": CONTEXT,
    "@type": "Blog",
    "@id": input.url,
    name: input.name,
    url: input.url,
    description: input.description,
    image: input.image,
    inLanguage: input.inLanguage,
    author: authorNode(input.author),
    publisher: input.publisher ? partyNode(input.publisher, input.publisherType) : undefined,
    isPartOf: partOfNode(input.isPartOf, "WebSite"),
    blogPost: input.posts?.map((post) => blogPostingNode({ ...post, isPartOf: undefined })),
  });
}

export function collectionPage(input: CollectionPageInput): JsonLd {
  return clean({
    "@context": CONTEXT,
    "@type": "CollectionPage",
    "@id": input.url,
    name: input.name,
    url: input.url,
    description: input.description,
    image: input.image,
    inLanguage: input.inLanguage,
    isPartOf: partOfNode(input.isPartOf, "WebSite"),
    breadcrumb: input.breadcrumb?.length ? breadcrumbNode(input.breadcrumb) : undefined,
    mainEntity: input.items ? itemListNode(input.items) : undefined,
  });
}

export function breadcrumbList(items: readonly BreadcrumbInput[]): JsonLd {
  return { "@context": CONTEXT, ...breadcrumbNode(items) };
}

export interface SiteLike {
  name: string;
  url: string;
  basePath?: string;
  description?: string;
  tagline?: string;
  locale?: string;
  lang?: string;
  language?: string;
  inLanguage?: string;
  logo?: string;
  image?: string;
  author?: AuthorLikeInput | PersonInput | string;
  publisher?: PersonInput | OrganizationInput | string;
  publisherType?: "person" | "organization";
  searchUrlTemplate?: string;
  symbol?: string;
  wordmark?: string;
  maker?: string | false;
}

export interface AuthorLikeInput {
  name: string;
  url?: string;
  href?: string;
  image?: string;
  avatar?: string | { src: string | { src: string } };
  sameAs?: readonly string[];
}

export interface FaqInput {
  question: string;
  answer: string;
}

export interface FaqPageInput {
  url: string;
  name?: string;
  faqs: readonly FaqInput[];
  inLanguage?: string;
}

export interface ProfilePageInput extends PersonInput {
  description?: string;
}

export interface SoftwareOfferInput {
  price: string | number;
  priceCurrency: string;
  url?: string;
}

export interface SoftwareApplicationInput {
  name: string;
  url: string;
  applicationCategory?: string;
  operatingSystem?: string;
  description?: string;
  offers?: SoftwareOfferInput;
  downloadUrl?: string;
  softwareVersion?: string;
  author?: PersonInput | string;
  image?: string;
  inLanguage?: string;
}

export interface SoftwareSourceCodeInput {
  name: string;
  url: string;
  codeRepository: string;
  programmingLanguage?: string | readonly string[];
  description?: string;
  author?: PersonInput | string;
}

export interface HomeJsonLdOptions {
  locale?: string;
  searchUrlTemplate?: string;
}

export interface PostJsonLdOptions {
  locale?: string;
  crumbs?: readonly BreadcrumbInput[];
}

function siteRootUrl(site: SiteLike): string {
  return absoluteEntryUrl(site, "/");
}

function siteLanguage(site: SiteLike, locale?: string): string | undefined {
  return locale ?? site.inLanguage ?? site.locale ?? site.language ?? site.lang;
}

function maybeAbsolute(site: SiteLike | undefined, value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (!site) return value;
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith("//")) return value;
  return absoluteEntryUrl(site, value);
}

function personInputOf(
  value: AuthorLikeInput | PersonInput | string | undefined,
  site?: SiteLike,
): PersonInput | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return { name: value };
  const author = value as AuthorLikeInput & PersonInput;
  const url = maybeAbsolute(site, author.url ?? author.href);
  const avatarSrc =
    typeof author.avatar === "string"
      ? author.avatar
      : author.avatar && typeof author.avatar.src === "string"
        ? author.avatar.src
        : undefined;
  return clean({
    name: author.name,
    url,
    image: maybeAbsolute(site, author.image ?? avatarSrc),
    sameAs: author.sameAs ? [...author.sameAs] : undefined,
  }) as unknown as PersonInput;
}

function organizationInputOf(value: OrganizationInput | PersonInput, site?: SiteLike): OrganizationInput {
  const personValue = personInputOf(value, site);
  return clean({
    name: value.name,
    url: personValue?.url,
    logo: maybeAbsolute(site, (value as OrganizationInput).logo),
    sameAs: value.sameAs ? [...value.sameAs] : undefined,
  }) as unknown as OrganizationInput;
}

function publisherParty(site: SiteLike): { value: PersonInput | OrganizationInput; type: "person" | "organization" } {
  const root = siteRootUrl(site);
  if (typeof site.publisher === "string") {
    return { value: { name: site.publisher, url: root }, type: "person" };
  }
  if (site.publisher) {
    const type = site.publisherType ?? ("logo" in site.publisher && site.publisher.logo ? "organization" : "person");
    return type === "organization"
      ? { value: organizationInputOf(site.publisher, site), type }
      : { value: personInputOf(site.publisher, site) ?? { name: site.name, url: root }, type };
  }
  const author = personInputOf(site.author, site);
  if (author) return { value: author, type: "person" };
  const type = site.publisherType ?? "organization";
  return type === "organization"
    ? { value: { name: site.name, url: root, logo: site.logo }, type }
    : { value: { name: site.name, url: root, image: site.logo }, type };
}

export function publisherFor(site: SiteLike): JsonLd {
  const party = publisherParty(site);
  return party.type === "organization"
    ? { "@context": CONTEXT, ...organizationNode(party.value) }
    : { "@context": CONTEXT, ...personNode(party.value) };
}

export function itemList(items: readonly ListItemInput[]): JsonLd {
  return { "@context": CONTEXT, ...itemListNode(items) };
}

export function faqPage(input: FaqPageInput): JsonLd {
  return clean({
    "@context": CONTEXT,
    "@type": "FAQPage",
    "@id": input.url,
    name: input.name,
    url: input.url,
    inLanguage: input.inLanguage,
    mainEntity: input.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  });
}

export function profilePage(input: ProfilePageInput): JsonLd {
  return clean({
    "@context": CONTEXT,
    "@type": "ProfilePage",
    "@id": input.url,
    url: input.url,
    description: input.description,
    mainEntity: personNode(input),
  });
}

export function softwareApplication(input: SoftwareApplicationInput): JsonLd {
  const author = typeof input.author === "string" ? { name: input.author } : input.author;
  return clean({
    "@context": CONTEXT,
    "@type": "SoftwareApplication",
    name: input.name,
    url: input.url,
    applicationCategory: input.applicationCategory,
    operatingSystem: input.operatingSystem,
    description: input.description,
    offers: input.offers
      ? clean({
          "@type": "Offer",
          price: input.offers.price,
          priceCurrency: input.offers.priceCurrency,
          url: input.offers.url ?? input.downloadUrl ?? input.url,
        })
      : undefined,
    downloadUrl: input.downloadUrl,
    softwareVersion: input.softwareVersion,
    author: author ? personNode(author) : undefined,
    image: input.image,
    inLanguage: input.inLanguage,
  });
}

export function softwareSourceCode(input: SoftwareSourceCodeInput): JsonLd {
  const author = typeof input.author === "string" ? { name: input.author } : input.author;
  return clean({
    "@context": CONTEXT,
    "@type": "SoftwareSourceCode",
    name: input.name,
    url: input.url,
    codeRepository: input.codeRepository,
    programmingLanguage: input.programmingLanguage,
    description: input.description,
    author: author ? personNode(author) : undefined,
  });
}

function searchTemplateUrl(site: SiteLike, template: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(template) || template.startsWith("//")) return template;
  const root = siteRootUrl(site).replace(/\/+$/, "");
  return template.startsWith("/") ? `${root}${template}` : `${root}/${template}`;
}

export function homeJsonLd(site: SiteLike, options: HomeJsonLdOptions = {}): JsonLd[] {
  const party = publisherParty(site);
  const node = webSite({
    name: site.name,
    url: siteRootUrl(site),
    description: site.description,
    inLanguage: siteLanguage(site, options.locale),
    publisher: party.value,
    publisherType: party.type,
  });
  const template = options.searchUrlTemplate ?? site.searchUrlTemplate;
  if (template && template.includes("{search_term_string}")) {
    node.potentialAction = {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: searchTemplateUrl(site, template) },
      "query-input": "required name=search_term_string",
    };
  }
  return [publisherFor(site), node];
}

function parentPath(path: string): string {
  const route = path.split(/[?#]/)[0] ?? "";
  const segments = route.split("/").filter(Boolean);
  const parents = segments.slice(0, -1);
  return parents.length > 0 ? `/${parents.join("/")}/` : "/";
}

export function postJsonLd(entry: SiteEntry, site: SiteLike, options: PostJsonLdOptions = {}): JsonLd[] {
  const published = entry.date ?? entry.updated;
  if (!published) throw new Error(`postJsonLd requires a date for ${entry.slug}`);
  const url = absoluteEntryUrl(site, entry.path);
  const cover = coverSrc(entry.cover);
  const image = cover ? maybeAbsolute(site, cover) : maybeAbsolute(site, site.image);
  const author = personInputOf(entry.author, site) ?? personInputOf(site.author, site);
  const party = publisherParty(site);
  const crumbs: BreadcrumbInput[] =
    options.crumbs && options.crumbs.length > 0
      ? options.crumbs.map((crumb) => ({ name: crumb.name, url: maybeAbsolute(site, crumb.url) ?? crumb.url }))
      : [
          { name: site.name, url: siteRootUrl(site) },
          { name: entry.title, url },
        ];
  const posting = blogPosting({
    headline: entry.title,
    url,
    description: entry.description,
    image,
    datePublished: published,
    dateModified: entry.updated ?? published,
    author,
    publisher: party.value,
    publisherType: party.type,
    keywords: entry.tags,
    articleSection: entry.topic ?? entry.section,
    inLanguage: siteLanguage(site, options.locale ?? entry.locales[0]),
    isPartOf: { url: absoluteEntryUrl(site, parentPath(entry.path)), name: site.name, type: "Blog" },
  });
  return [posting, breadcrumbList(crumbs)];
}

export function docsJsonLd(site: SiteLike, crumbs: readonly BreadcrumbInput[]): JsonLd {
  if (crumbs.length === 0) throw new Error("docsJsonLd requires at least one breadcrumb");
  const absoluteCrumbs = crumbs.map((crumb) => ({
    name: crumb.name,
    url: maybeAbsolute(site, crumb.url) ?? crumb.url,
  }));
  const last = absoluteCrumbs[absoluteCrumbs.length - 1];
  if (!last) throw new Error("docsJsonLd requires at least one breadcrumb");
  return collectionPage({
    name: last.name,
    url: last.url,
    inLanguage: siteLanguage(site),
    isPartOf: { url: siteRootUrl(site), name: site.name, type: "WebSite" },
    breadcrumb: absoluteCrumbs,
  });
}
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
