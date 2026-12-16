import { brandkit_pages_head_about_description } from "$paraglide/messages/brandkit_pages_head_about_description.js";
import { brandkit_pages_head_changelog_description } from "$paraglide/messages/brandkit_pages_head_changelog_description.js";
import { brandkit_pages_head_contact_description } from "$paraglide/messages/brandkit_pages_head_contact_description.js";
import { brandkit_pages_head_faq_description } from "$paraglide/messages/brandkit_pages_head_faq_description.js";
import { brandkit_pages_head_pricing_description } from "$paraglide/messages/brandkit_pages_head_pricing_description.js";
import { brandkit_pages_head_privacy_description } from "$paraglide/messages/brandkit_pages_head_privacy_description.js";
import { brandkit_pages_head_terms_description } from "$paraglide/messages/brandkit_pages_head_terms_description.js";
import { brandkit_pages_head_title } from "$paraglide/messages/brandkit_pages_head_title.js";
import { brandkit_pages_nav_about } from "$paraglide/messages/brandkit_pages_nav_about.js";
import { brandkit_pages_nav_blog } from "$paraglide/messages/brandkit_pages_nav_blog.js";
import { brandkit_pages_nav_changelog } from "$paraglide/messages/brandkit_pages_nav_changelog.js";
import { brandkit_pages_nav_contact } from "$paraglide/messages/brandkit_pages_nav_contact.js";
import { brandkit_pages_nav_faq } from "$paraglide/messages/brandkit_pages_nav_faq.js";
import { brandkit_pages_nav_pricing } from "$paraglide/messages/brandkit_pages_nav_pricing.js";
import { brandkit_pages_nav_privacy } from "$paraglide/messages/brandkit_pages_nav_privacy.js";
import { brandkit_pages_nav_terms } from "$paraglide/messages/brandkit_pages_nav_terms.js";
import { baseLocale, locales } from "$paraglide/runtime.js";
import { stripLocale } from "@hmziqrs/brand-core/i18n/routing";
import type { SiteHeadProps } from "@hmziqrs/brand-core/props";
import { twinPath } from "@hmziqrs/brand-core/site-index";
import { blogEntries, docsSite, groupTranslations, post } from "#lib/content.js";
import site from "#lib/site.js";
import type { LayoutLoad } from "./$types";

function ogSrc(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "");
  return clean ? `/og${clean}.png` : "/og.png";
}

export const load: LayoutLoad = async ({ url, params }) => {
  const bare = stripLocale(url.pathname, locales, baseLocale);
  const siteName = site.name;
  const titleFor = (page: string) => brandkit_pages_head_title({ page, siteName });
  const standard: Record<string, { title: string; description: string }> = {
    "/about": {
      title: titleFor(brandkit_pages_nav_about()),
      description: brandkit_pages_head_about_description({ siteName }),
    },
    "/pricing": {
      title: titleFor(brandkit_pages_nav_pricing()),
      description: brandkit_pages_head_pricing_description({ siteName }),
    },
    "/changelog": {
      title: titleFor(brandkit_pages_nav_changelog()),
      description: brandkit_pages_head_changelog_description({ siteName }),
    },
    "/contact": {
      title: titleFor(brandkit_pages_nav_contact()),
      description: brandkit_pages_head_contact_description({ siteName }),
    },
    "/faq": {
      title: titleFor(brandkit_pages_nav_faq()),
      description: brandkit_pages_head_faq_description({ siteName }),
    },
    "/privacy": {
      title: titleFor(brandkit_pages_nav_privacy()),
      description: brandkit_pages_head_privacy_description({ siteName }),
    },
    "/terms": {
      title: titleFor(brandkit_pages_nav_terms()),
      description: brandkit_pages_head_terms_description({ siteName }),
    },
    "/blog": {
      title: titleFor(brandkit_pages_nav_blog()),
      description: "Example posts, written in Markdown through the kit's blocks.",
    },
    "/categories": { title: titleFor("Categories"), description: "Browse posts by category." },
    "/tags": { title: titleFor("Tags"), description: "Browse posts by tag." },
  };
  let title: string = siteName;
  let description: string | undefined = site.description;
  let presentLocales: string[] | undefined;
  const groupsOf = async () =>
    groupTranslations(
      (await blogEntries()).filter((entry) => !entry.metadata.draft),
      locales,
    );
  const foundStandard = standard[bare];
  if (bare === "/") {
    const { landing } = await import("#lib/example.js");
    title = landing.head.title;
    description = landing.head.description;
  } else if (foundStandard) {
    title = foundStandard.title;
    description = foundStandard.description;
  } else if (params.slug) {
    const found = await post(params.slug);
    if (found) {
      title = titleFor(found.entry.metadata.title);
      description = found.entry.metadata.description;
    }
    const group = (await groupsOf()).find((candidate) => candidate.slug === params.slug);
    presentLocales = group ? Object.keys(group.byLocale) : undefined;
  } else if (bare.startsWith("/category/")) {
    const label = decodeURIComponent(bare.slice("/category/".length));
    title = titleFor(label);
    const groups = await groupsOf();
    presentLocales = locales.filter((candidate) =>
      groups.some((group) => group.byLocale[candidate]?.metadata.category === label),
    );
  } else if (bare.startsWith("/tags/")) {
    const label = decodeURIComponent(bare.slice("/tags/".length));
    title = titleFor(label);
    const groups = await groupsOf();
    presentLocales = locales.filter((candidate) =>
      groups.some((group) => (group.byLocale[candidate]?.metadata.tags ?? []).includes(label)),
    );
  }
  const head: SiteHeadProps = {
    title,
    description,
    pathname: url.pathname,
    canonical: false,
    theme: false,
    image: { src: ogSrc(url.pathname), width: 1200, height: 630, alt: title },
    twins: { md: twinPath(url.pathname, ".md"), txt: twinPath(url.pathname, ".txt") },
  };
  const view = await docsSite();
  return { head, locales: presentLocales, docSlugs: Object.keys(view.pages) };
};
