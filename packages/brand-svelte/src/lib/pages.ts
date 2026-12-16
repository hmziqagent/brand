import type {
  PagesMessages,
  StandardContactChannel,
  StandardContactChannelId,
  StandardContactPageData,
  StandardLegalExtraSection,
  StandardPagesInput,
  StandardSocials,
} from "@hmziqrs/brand-core/pages";
import { brandkit_pages_privacy_tab } from "$paraglide/messages/brandkit_pages_privacy_tab.js";
import { brandkit_pages_privacy_title_a } from "$paraglide/messages/brandkit_pages_privacy_title_a.js";
import { brandkit_pages_privacy_title_b } from "$paraglide/messages/brandkit_pages_privacy_title_b.js";
import { brandkit_pages_privacy_short } from "$paraglide/messages/brandkit_pages_privacy_short.js";
import { brandkit_pages_privacy_other } from "$paraglide/messages/brandkit_pages_privacy_other.js";
import { brandkit_pages_privacy_close_label } from "$paraglide/messages/brandkit_pages_privacy_close_label.js";
import { brandkit_pages_privacy_scope_title } from "$paraglide/messages/brandkit_pages_privacy_scope_title.js";
import { brandkit_pages_privacy_scope_body } from "$paraglide/messages/brandkit_pages_privacy_scope_body.js";
import { brandkit_pages_privacy_collect_title } from "$paraglide/messages/brandkit_pages_privacy_collect_title.js";
import { brandkit_pages_privacy_collect_intro } from "$paraglide/messages/brandkit_pages_privacy_collect_intro.js";
import { brandkit_pages_privacy_collect_item_1 } from "$paraglide/messages/brandkit_pages_privacy_collect_item_1.js";
import { brandkit_pages_privacy_collect_item_2 } from "$paraglide/messages/brandkit_pages_privacy_collect_item_2.js";
import { brandkit_pages_privacy_collect_item_3 } from "$paraglide/messages/brandkit_pages_privacy_collect_item_3.js";
import { brandkit_pages_privacy_collect_item_4 } from "$paraglide/messages/brandkit_pages_privacy_collect_item_4.js";
import { brandkit_pages_privacy_collect_item_5 } from "$paraglide/messages/brandkit_pages_privacy_collect_item_5.js";
import { brandkit_pages_privacy_not_collect_title } from "$paraglide/messages/brandkit_pages_privacy_not_collect_title.js";
import { brandkit_pages_privacy_not_collect_intro } from "$paraglide/messages/brandkit_pages_privacy_not_collect_intro.js";
import { brandkit_pages_privacy_not_collect_item_1 } from "$paraglide/messages/brandkit_pages_privacy_not_collect_item_1.js";
import { brandkit_pages_privacy_not_collect_item_2 } from "$paraglide/messages/brandkit_pages_privacy_not_collect_item_2.js";
import { brandkit_pages_privacy_not_collect_item_3 } from "$paraglide/messages/brandkit_pages_privacy_not_collect_item_3.js";
import { brandkit_pages_privacy_not_collect_item_4 } from "$paraglide/messages/brandkit_pages_privacy_not_collect_item_4.js";
import { brandkit_pages_privacy_newsletter_title } from "$paraglide/messages/brandkit_pages_privacy_newsletter_title.js";
import { brandkit_pages_privacy_newsletter_body } from "$paraglide/messages/brandkit_pages_privacy_newsletter_body.js";
import { brandkit_pages_privacy_storage_title } from "$paraglide/messages/brandkit_pages_privacy_storage_title.js";
import { brandkit_pages_privacy_storage_body } from "$paraglide/messages/brandkit_pages_privacy_storage_body.js";
import { brandkit_pages_privacy_storage_cookies } from "$paraglide/messages/brandkit_pages_privacy_storage_cookies.js";
import { brandkit_pages_privacy_analytics_title } from "$paraglide/messages/brandkit_pages_privacy_analytics_title.js";
import { brandkit_pages_privacy_analytics_body } from "$paraglide/messages/brandkit_pages_privacy_analytics_body.js";
import { brandkit_pages_privacy_third_party_title } from "$paraglide/messages/brandkit_pages_privacy_third_party_title.js";
import { brandkit_pages_privacy_third_party_body } from "$paraglide/messages/brandkit_pages_privacy_third_party_body.js";
import { brandkit_pages_privacy_choices_title } from "$paraglide/messages/brandkit_pages_privacy_choices_title.js";
import { brandkit_pages_privacy_choices_item_1 } from "$paraglide/messages/brandkit_pages_privacy_choices_item_1.js";
import { brandkit_pages_privacy_choices_item_2 } from "$paraglide/messages/brandkit_pages_privacy_choices_item_2.js";
import { brandkit_pages_privacy_choices_item_3 } from "$paraglide/messages/brandkit_pages_privacy_choices_item_3.js";
import { brandkit_pages_privacy_contact_title } from "$paraglide/messages/brandkit_pages_privacy_contact_title.js";
import { brandkit_pages_privacy_contact_body } from "$paraglide/messages/brandkit_pages_privacy_contact_body.js";
import { brandkit_pages_terms_tab } from "$paraglide/messages/brandkit_pages_terms_tab.js";
import { brandkit_pages_terms_title_a } from "$paraglide/messages/brandkit_pages_terms_title_a.js";
import { brandkit_pages_terms_title_b } from "$paraglide/messages/brandkit_pages_terms_title_b.js";
import { brandkit_pages_terms_short } from "$paraglide/messages/brandkit_pages_terms_short.js";
import { brandkit_pages_terms_other } from "$paraglide/messages/brandkit_pages_terms_other.js";
import { brandkit_pages_terms_close_label } from "$paraglide/messages/brandkit_pages_terms_close_label.js";
import { brandkit_pages_terms_acceptance_title } from "$paraglide/messages/brandkit_pages_terms_acceptance_title.js";
import { brandkit_pages_terms_acceptance_body } from "$paraglide/messages/brandkit_pages_terms_acceptance_body.js";
import { brandkit_pages_terms_permitted_use_title } from "$paraglide/messages/brandkit_pages_terms_permitted_use_title.js";
import { brandkit_pages_terms_permitted_use_body } from "$paraglide/messages/brandkit_pages_terms_permitted_use_body.js";
import { brandkit_pages_terms_ownership_title } from "$paraglide/messages/brandkit_pages_terms_ownership_title.js";
import { brandkit_pages_terms_ownership_body } from "$paraglide/messages/brandkit_pages_terms_ownership_body.js";
import { brandkit_pages_terms_software_title } from "$paraglide/messages/brandkit_pages_terms_software_title.js";
import { brandkit_pages_terms_software_intro } from "$paraglide/messages/brandkit_pages_terms_software_intro.js";
import { brandkit_pages_terms_software_item_1 } from "$paraglide/messages/brandkit_pages_terms_software_item_1.js";
import { brandkit_pages_terms_software_item_2 } from "$paraglide/messages/brandkit_pages_terms_software_item_2.js";
import { brandkit_pages_terms_software_item_3 } from "$paraglide/messages/brandkit_pages_terms_software_item_3.js";
import { brandkit_pages_terms_external_links_title } from "$paraglide/messages/brandkit_pages_terms_external_links_title.js";
import { brandkit_pages_terms_external_links_body } from "$paraglide/messages/brandkit_pages_terms_external_links_body.js";
import { brandkit_pages_terms_conduct_title } from "$paraglide/messages/brandkit_pages_terms_conduct_title.js";
import { brandkit_pages_terms_conduct_body } from "$paraglide/messages/brandkit_pages_terms_conduct_body.js";
import { brandkit_pages_terms_no_warranty_title } from "$paraglide/messages/brandkit_pages_terms_no_warranty_title.js";
import { brandkit_pages_terms_no_warranty_caps_label } from "$paraglide/messages/brandkit_pages_terms_no_warranty_caps_label.js";
import { brandkit_pages_terms_no_warranty_caps_text } from "$paraglide/messages/brandkit_pages_terms_no_warranty_caps_text.js";
import { brandkit_pages_terms_no_warranty_body } from "$paraglide/messages/brandkit_pages_terms_no_warranty_body.js";
import { brandkit_pages_terms_liability_title } from "$paraglide/messages/brandkit_pages_terms_liability_title.js";
import { brandkit_pages_terms_liability_body } from "$paraglide/messages/brandkit_pages_terms_liability_body.js";
import { brandkit_pages_terms_contact_title } from "$paraglide/messages/brandkit_pages_terms_contact_title.js";
import { brandkit_pages_terms_contact_body } from "$paraglide/messages/brandkit_pages_terms_contact_body.js";
import { brandkit_pages_contact_title } from "$paraglide/messages/brandkit_pages_contact_title.js";
import { brandkit_pages_contact_title_accent } from "$paraglide/messages/brandkit_pages_contact_title_accent.js";
import { brandkit_pages_contact_lede } from "$paraglide/messages/brandkit_pages_contact_lede.js";
import { brandkit_pages_contact_replies_note } from "$paraglide/messages/brandkit_pages_contact_replies_note.js";
import { brandkit_pages_contact_email_label } from "$paraglide/messages/brandkit_pages_contact_email_label.js";
import { brandkit_pages_contact_email_summary } from "$paraglide/messages/brandkit_pages_contact_email_summary.js";
import { brandkit_pages_contact_github_label } from "$paraglide/messages/brandkit_pages_contact_github_label.js";
import { brandkit_pages_contact_github_summary } from "$paraglide/messages/brandkit_pages_contact_github_summary.js";
import { brandkit_pages_contact_x_label } from "$paraglide/messages/brandkit_pages_contact_x_label.js";
import { brandkit_pages_contact_x_summary } from "$paraglide/messages/brandkit_pages_contact_x_summary.js";
import { brandkit_pages_contact_linkedin_label } from "$paraglide/messages/brandkit_pages_contact_linkedin_label.js";
import { brandkit_pages_contact_linkedin_summary } from "$paraglide/messages/brandkit_pages_contact_linkedin_summary.js";
import { brandkit_pages_contact_website_label } from "$paraglide/messages/brandkit_pages_contact_website_label.js";
import { brandkit_pages_contact_website_summary } from "$paraglide/messages/brandkit_pages_contact_website_summary.js";
import { brandkit_pages_faq_title_a } from "$paraglide/messages/brandkit_pages_faq_title_a.js";
import { brandkit_pages_faq_title_b } from "$paraglide/messages/brandkit_pages_faq_title_b.js";
import { brandkit_pages_faq_close_title } from "$paraglide/messages/brandkit_pages_faq_close_title.js";
import { brandkit_pages_faq_close_primary } from "$paraglide/messages/brandkit_pages_faq_close_primary.js";
import { brandkit_pages_faq_close_secondary } from "$paraglide/messages/brandkit_pages_faq_close_secondary.js";
import { brandkit_pages_not_found_title } from "$paraglide/messages/brandkit_pages_not_found_title.js";
import { brandkit_pages_not_found_lede } from "$paraglide/messages/brandkit_pages_not_found_lede.js";
import { brandkit_pages_not_found_home_label } from "$paraglide/messages/brandkit_pages_not_found_home_label.js";
import { brandkit_pages_not_found_docs_label } from "$paraglide/messages/brandkit_pages_not_found_docs_label.js";
import { brandkit_pages_not_found_hint } from "$paraglide/messages/brandkit_pages_not_found_hint.js";
import { brandkit_pages_not_found_error_title } from "$paraglide/messages/brandkit_pages_not_found_error_title.js";

export {
  standardContactPage,
  standardFaqIntro,
  standardLegalDocs,
  standardNotFoundPage,
} from "@hmziqrs/brand-core/pages";
export type {
  PagesMessages,
  StandardContactChannel,
  StandardContactChannelId,
  StandardContactPageData,
  StandardLegalExtraSection,
  StandardPagesInput,
  StandardSocials,
};

export const pagesMessages: PagesMessages = {
  privacyTab: brandkit_pages_privacy_tab,
  privacyTitleA: brandkit_pages_privacy_title_a,
  privacyTitleB: brandkit_pages_privacy_title_b,
  privacyShort: brandkit_pages_privacy_short,
  privacyOther: brandkit_pages_privacy_other,
  privacyCloseLabel: brandkit_pages_privacy_close_label,
  privacyScopeTitle: brandkit_pages_privacy_scope_title,
  privacyScopeBody: brandkit_pages_privacy_scope_body,
  privacyCollectTitle: brandkit_pages_privacy_collect_title,
  privacyCollectIntro: brandkit_pages_privacy_collect_intro,
  privacyCollectItem1: brandkit_pages_privacy_collect_item_1,
  privacyCollectItem2: brandkit_pages_privacy_collect_item_2,
  privacyCollectItem3: brandkit_pages_privacy_collect_item_3,
  privacyCollectItem4: brandkit_pages_privacy_collect_item_4,
  privacyCollectItem5: brandkit_pages_privacy_collect_item_5,
  privacyNotCollectTitle: brandkit_pages_privacy_not_collect_title,
  privacyNotCollectIntro: brandkit_pages_privacy_not_collect_intro,
  privacyNotCollectItem1: brandkit_pages_privacy_not_collect_item_1,
  privacyNotCollectItem2: brandkit_pages_privacy_not_collect_item_2,
  privacyNotCollectItem3: brandkit_pages_privacy_not_collect_item_3,
  privacyNotCollectItem4: brandkit_pages_privacy_not_collect_item_4,
  privacyNewsletterTitle: brandkit_pages_privacy_newsletter_title,
  privacyNewsletterBody: brandkit_pages_privacy_newsletter_body,
  privacyStorageTitle: brandkit_pages_privacy_storage_title,
  privacyStorageBody: brandkit_pages_privacy_storage_body,
  privacyStorageCookies: brandkit_pages_privacy_storage_cookies,
  privacyAnalyticsTitle: brandkit_pages_privacy_analytics_title,
  privacyAnalyticsBody: brandkit_pages_privacy_analytics_body,
  privacyThirdPartyTitle: brandkit_pages_privacy_third_party_title,
  privacyThirdPartyBody: brandkit_pages_privacy_third_party_body,
  privacyChoicesTitle: brandkit_pages_privacy_choices_title,
  privacyChoicesItem1: brandkit_pages_privacy_choices_item_1,
  privacyChoicesItem2: brandkit_pages_privacy_choices_item_2,
  privacyChoicesItem3: brandkit_pages_privacy_choices_item_3,
  privacyContactTitle: brandkit_pages_privacy_contact_title,
  privacyContactBody: brandkit_pages_privacy_contact_body,
  termsTab: brandkit_pages_terms_tab,
  termsTitleA: brandkit_pages_terms_title_a,
  termsTitleB: brandkit_pages_terms_title_b,
  termsShort: brandkit_pages_terms_short,
  termsOther: brandkit_pages_terms_other,
  termsCloseLabel: brandkit_pages_terms_close_label,
  termsAcceptanceTitle: brandkit_pages_terms_acceptance_title,
  termsAcceptanceBody: brandkit_pages_terms_acceptance_body,
  termsPermittedUseTitle: brandkit_pages_terms_permitted_use_title,
  termsPermittedUseBody: brandkit_pages_terms_permitted_use_body,
  termsOwnershipTitle: brandkit_pages_terms_ownership_title,
  termsOwnershipBody: brandkit_pages_terms_ownership_body,
  termsSoftwareTitle: brandkit_pages_terms_software_title,
  termsSoftwareIntro: brandkit_pages_terms_software_intro,
  termsSoftwareItem1: brandkit_pages_terms_software_item_1,
  termsSoftwareItem2: brandkit_pages_terms_software_item_2,
  termsSoftwareItem3: brandkit_pages_terms_software_item_3,
  termsExternalLinksTitle: brandkit_pages_terms_external_links_title,
  termsExternalLinksBody: brandkit_pages_terms_external_links_body,
  termsConductTitle: brandkit_pages_terms_conduct_title,
  termsConductBody: brandkit_pages_terms_conduct_body,
  termsNoWarrantyTitle: brandkit_pages_terms_no_warranty_title,
  termsNoWarrantyCapsLabel: brandkit_pages_terms_no_warranty_caps_label,
  termsNoWarrantyCapsText: brandkit_pages_terms_no_warranty_caps_text,
  termsNoWarrantyBody: brandkit_pages_terms_no_warranty_body,
  termsLiabilityTitle: brandkit_pages_terms_liability_title,
  termsLiabilityBody: brandkit_pages_terms_liability_body,
  termsContactTitle: brandkit_pages_terms_contact_title,
  termsContactBody: brandkit_pages_terms_contact_body,
  contactTitle: brandkit_pages_contact_title,
  contactTitleAccent: brandkit_pages_contact_title_accent,
  contactLede: brandkit_pages_contact_lede,
  contactRepliesNote: brandkit_pages_contact_replies_note,
  contactEmailLabel: brandkit_pages_contact_email_label,
  contactEmailSummary: brandkit_pages_contact_email_summary,
  contactGithubLabel: brandkit_pages_contact_github_label,
  contactGithubSummary: brandkit_pages_contact_github_summary,
  contactXLabel: brandkit_pages_contact_x_label,
  contactXSummary: brandkit_pages_contact_x_summary,
  contactLinkedinLabel: brandkit_pages_contact_linkedin_label,
  contactLinkedinSummary: brandkit_pages_contact_linkedin_summary,
  contactWebsiteLabel: brandkit_pages_contact_website_label,
  contactWebsiteSummary: brandkit_pages_contact_website_summary,
  faqTitleA: brandkit_pages_faq_title_a,
  faqTitleB: brandkit_pages_faq_title_b,
  faqCloseTitle: brandkit_pages_faq_close_title,
  faqClosePrimary: brandkit_pages_faq_close_primary,
  faqCloseSecondary: brandkit_pages_faq_close_secondary,
  notFoundTitle: brandkit_pages_not_found_title,
  notFoundLede: brandkit_pages_not_found_lede,
  notFoundHomeLabel: brandkit_pages_not_found_home_label,
  notFoundDocsLabel: brandkit_pages_not_found_docs_label,
  notFoundHint: brandkit_pages_not_found_hint,
  notFoundErrorTitle: brandkit_pages_not_found_error_title,
};
