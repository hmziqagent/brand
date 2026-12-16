import type { ComponentProps } from "astro/types";
import type BackLinkPiece from "./blocks/site/back-link.astro";
import type BrandDevCheckPiece from "./blocks/site/brand-dev-check.astro";
import type AnnouncementPiece from "./components/announcement.astro";
import type BannerPiece from "./components/banner.astro";
export { default as LocalizedHead } from "./components/localized-head.astro";
export { default as LocaleSwitcher } from "./components/locale-switcher.astro";
import type ConsentBannerPiece from "./components/consent-banner.astro";
import type LegalDocumentPiece from "./blocks/content/legal-document.astro";
import type NewsletterBandPiece from "./blocks/sections/newsletter-band.astro";
import type NewsletterFormPiece from "./components/newsletter-form.astro";
import type SectionPiece from "./blocks/site/section.astro";
import type SitePagePiece from "./blocks/site/site-page.astro";
import type SocialIconPiece from "./components/social-icon.astro";
import type ThemeInitPiece from "./components/theme-init.astro";
import type ThemeTogglePiece from "./components/theme-toggle.astro";
import type ThemedImagePiece from "./components/themed-image.astro";
import type StatusPanelPiece from "./blocks/site/status-panel.astro";
import type TurnstilePiece from "./components/turnstile.astro";
import type DocsLayoutPiece from "./blocks/content/docs-layout.astro";
import type DocsSidebarPiece from "./blocks/content/docs-sidebar.astro";
import type FirebaseAnalyticsPiece from "./components/firebase-analytics.astro";
import type TweaksInitPiece from "./components/tweaks-init.astro";
import type TweaksPanelPiece from "./components/tweaks-panel.astro";
import type ContactFormPiece from "./components/contact-form.astro";
import type SearchModalPiece from "./components/search-modal.astro";
import type ProjectCardPiece from "./components/project-card.astro";
import type ProviderCardPiece from "./components/provider-card.astro";
import type FeedbackWidgetPiece from "./components/feedback-widget.astro";
import type MarqueePiece from "./components/marquee.astro";
import type ProjectDetailPiece from "./blocks/content/project-detail.astro";
import type ProjectIndexPiece from "./blocks/content/project-index.astro";
import type ProviderPagePiece from "./blocks/content/provider-page.astro";
import type DownloadPagePiece from "./blocks/content/download-page.astro";
import type InstallPagePiece from "./blocks/content/install-page.astro";
import type ServicesPagePiece from "./blocks/sections/services-page.astro";
import type TestimonialsPiece from "./blocks/sections/testimonials.astro";

export type * from "./types.ts";
export { type BrandCnTokens, cn, mergeStyle, setBrandCn, styleText } from "./brand-utils.ts";
export { stripBase, withBase } from "./paths.ts";
export { icons, site, version } from "./site.ts";

export { default as Section } from "./blocks/site/section.astro";
export { default as SectionBlock } from "./blocks/site/section-block.astro";
export { default as SitePage } from "./blocks/site/site-page.astro";
export { default as BackLink } from "./blocks/site/back-link.astro";
export { default as ThemedImage } from "./components/themed-image.astro";
export { default as NewsletterBand } from "./blocks/sections/newsletter-band.astro";
export { default as LegalDocument } from "./blocks/content/legal-document.astro";
export { default as CtaPanel } from "./blocks/content/cta-panel.astro";
export { default as ContactPage } from "./blocks/content/contact-page.astro";
export { default as AboutPage } from "./blocks/content/about-page.astro";
export { default as FaqDocument } from "./blocks/content/faq-document.astro";
export { default as NewsletterForm } from "./components/newsletter-form.astro";
export type { NewsletterMessage } from "./components/newsletter-form.astro";
export { default as Announcement } from "./components/announcement.astro";
export { default as Banner } from "./components/banner.astro";
export { default as ConsentBanner } from "./components/consent-banner.astro";
export type { ConsentKind } from "./components/consent-banner.astro";
export { default as Turnstile } from "./components/turnstile.astro";
export type { TurnstileOptions } from "./components/turnstile.astro";
export { default as SocialIcon } from "./components/social-icon.astro";
export { default as ThemeToggle } from "./components/theme-toggle.astro";
export { default as ThemeInit } from "./components/theme-init.astro";
export { default as BrandDevCheck } from "./blocks/site/brand-dev-check.astro";
export type { Props as SiteHeadProps, SiteHeadImage } from "./blocks/site/site-head.astro";
export type { Props as SiteLayoutProps } from "./blocks/site/site-layout.astro";
export type { Props as NavBarProps } from "./components/nav-bar.astro";
export type { MenuItem as NavMenuItem } from "./components/nav-bar-menu.astro";
export type { Props as SiteFooterProps } from "./components/site-footer.astro";
export type { FooterSocial } from "./components/footer-ui.ts";
export type { LegalDocument as LegalDocumentData } from "@hmziqrs/brand-core/legal-page";
export type { ContactMethod, ContactElsewhereLink, ContactPageData } from "@hmziqrs/brand-core/contact-page";
export type {
  AboutIcon,
  AboutLink,
  AboutCard,
  AboutCardGroup,
  AboutPrinciple,
  AboutPageData,
} from "@hmziqrs/brand-core/about-page";
export type { FaqDocumentEntry, FaqDocumentData } from "@hmziqrs/brand-core/faq-document";
export type { ContactPageProps, AboutPageProps, FaqDocumentProps } from "@hmziqrs/brand-core/props";

export type SectionProps = ComponentProps<typeof SectionPiece>;
export type SitePageProps = ComponentProps<typeof SitePagePiece>;
export type BackLinkProps = ComponentProps<typeof BackLinkPiece>;
export type ThemedImageProps = ComponentProps<typeof ThemedImagePiece>;
export type NewsletterBandProps = ComponentProps<typeof NewsletterBandPiece>;
export type LegalDocumentProps = ComponentProps<typeof LegalDocumentPiece>;
export type NewsletterFormProps = ComponentProps<typeof NewsletterFormPiece>;
export type AnnouncementProps = ComponentProps<typeof AnnouncementPiece>;
export type BannerProps = ComponentProps<typeof BannerPiece>;
export type ConsentBannerProps = ComponentProps<typeof ConsentBannerPiece>;
export type SocialIconProps = ComponentProps<typeof SocialIconPiece>;
export type ThemeToggleProps = ComponentProps<typeof ThemeTogglePiece>;
export type ThemeInitProps = ComponentProps<typeof ThemeInitPiece>;
export type BrandDevCheckProps = ComponentProps<typeof BrandDevCheckPiece>;
export type StatusPanelProps = ComponentProps<typeof StatusPanelPiece>;
export type TurnstileProps = ComponentProps<typeof TurnstilePiece>;
export type DocsLayoutProps = ComponentProps<typeof DocsLayoutPiece>;
export type DocsSidebarProps = ComponentProps<typeof DocsSidebarPiece>;
export type FirebaseAnalyticsProps = ComponentProps<typeof FirebaseAnalyticsPiece>;
export type TweaksInitProps = ComponentProps<typeof TweaksInitPiece>;
export type TweaksPanelProps = ComponentProps<typeof TweaksPanelPiece>;
export type ContactFormProps = ComponentProps<typeof ContactFormPiece>;
export type SearchModalProps = ComponentProps<typeof SearchModalPiece>;
export type ProjectCardProps = ComponentProps<typeof ProjectCardPiece>;
export type ProviderCardProps = ComponentProps<typeof ProviderCardPiece>;
export type FeedbackWidgetProps = ComponentProps<typeof FeedbackWidgetPiece>;
export type MarqueeProps = ComponentProps<typeof MarqueePiece>;
export type ProjectDetailProps = ComponentProps<typeof ProjectDetailPiece>;
export type ProjectIndexProps = ComponentProps<typeof ProjectIndexPiece>;
export type ProviderPageProps = ComponentProps<typeof ProviderPagePiece>;
export type DownloadPageProps = ComponentProps<typeof DownloadPagePiece>;
export type InstallPageProps = ComponentProps<typeof InstallPagePiece>;
export type ServicesPageProps = ComponentProps<typeof ServicesPagePiece>;
export type TestimonialsProps = ComponentProps<typeof TestimonialsPiece>;

export { default as BandArcs } from "./components/band-arcs.astro";
export { default as Bento } from "./components/bento.astro";
export { default as BrandIcon } from "./components/brand-icon.astro";
export { default as CodeBlock } from "./components/code-block.astro";
export { default as CodeLines } from "./components/code-lines.astro";
export { default as Command } from "./components/command.astro";
export { default as CommandBar } from "./components/command-bar.astro";
export { default as CommentThread } from "./components/comment-thread.astro";
export { default as CommandBox } from "./components/command-box.astro";
export { default as CommandPalette } from "./components/command-palette.astro";
export { default as CopyButton } from "./components/copy-button.astro";
export { default as CornerRings } from "./components/corner-rings.astro";
export { default as CryptoDonate } from "./components/crypto-donate.astro";
export { default as DataTable } from "./components/data-table.astro";
export { default as Glass } from "./components/glass.astro";
export { default as HorizonRings } from "./components/horizon-rings.astro";
export { default as IconTile } from "./components/icon-tile.astro";
export { default as InlineCode } from "./components/inline-code.astro";
export { default as Mark } from "./components/mark.astro";
export { default as Marker } from "./components/marker.astro";
export { default as MaterialCard } from "./components/material-card.astro";
export { default as MaterialStage } from "./components/material-stage.astro";
export { default as NavBar } from "./components/nav-bar.astro";
export type { NavAnnouncement, NavChild, NavLink } from "./components/nav-bar.astro";
export { default as Notice } from "./components/notice.astro";
export { default as PersonCard } from "./components/person-card.astro";
export { default as Question } from "./components/question.astro";
export { default as Questions } from "./components/questions.astro";
export { default as PagerLink } from "./components/pager-link.astro";
export { default as ChannelCard } from "./components/channel-card.astro";
export { default as NumberedHeading } from "./components/numbered-heading.astro";
export { default as RingGauge } from "./components/ring-gauge.astro";
export { default as Rings } from "./components/rings.astro";
export { default as RollingNumber } from "./components/rolling-number.astro";
export { default as Scene } from "./components/scene.astro";
export { default as Segmented } from "./components/segmented.astro";
export { default as StatusRing } from "./components/status-ring.astro";
export { default as Tag } from "./components/tag.astro";
export { default as CommentComposer } from "./components/comment-composer.astro";
export { default as CommentList } from "./components/comment-list.astro";
export { default as WindowChrome } from "./components/window-chrome.astro";
export { default as ListRow } from "./components/list-row.astro";
export { default as TerminalBody } from "./components/terminal-body.astro";
export { default as TerminalLine } from "./components/terminal-line.astro";
export { default as TerminalWindow } from "./components/terminal-window.astro";
export { default as Toc } from "./components/toc.astro";
export { default as RailNav } from "./components/rail-nav.astro";
export type { TocItem } from "./components/toc.astro";
export { default as Wordmark } from "./components/wordmark.astro";
export type { TerminalLineData } from "./components/terminal-line";
export type { CodeFile, CodeLanguage } from "./components/code-tokenize";

export { default as BigNumbers } from "./blocks/site/big-numbers.astro";
export { default as Bullets } from "./blocks/site/bullets.astro";
export { default as ButtonLink } from "./blocks/site/button-link.astro";
export { default as CheckList } from "./blocks/site/check-list.astro";
export { default as Container } from "./blocks/site/container.astro";
export { default as EmptyNote } from "./blocks/site/empty-note.astro";
export { default as FaqSection } from "./blocks/site/faq-section.astro";
export { default as Hero } from "./blocks/site/hero.astro";
export { default as HeroShell } from "./blocks/site/hero-shell.astro";
export { default as HeroActions } from "./blocks/site/hero-actions.astro";
export { default as HeroLede } from "./blocks/site/hero-lede.astro";
export { default as HeroNote } from "./blocks/site/hero-note.astro";
export { default as HeroNotes } from "./blocks/site/hero-notes.astro";
export { default as HeroTitle } from "./blocks/site/hero-title.astro";
export { default as LinkBar } from "./blocks/site/link-bar.astro";
export { default as OutlineCard } from "./blocks/site/outline-card.astro";
export { default as PageIntro } from "./blocks/site/page-intro.astro";
export { default as AboutEssay } from "./blocks/site/about-essay.astro";
export { default as ContactDirect } from "./blocks/site/contact-direct.astro";
export { default as CvPage } from "./blocks/site/cv-page.astro";
export type { CvData, CvProject, CvRole } from "@hmziqrs/brand-core/cv-page";
export { default as PricingCard } from "./blocks/site/pricing-card.astro";
export { default as PricingCompare } from "./blocks/site/pricing-compare.astro";
export { default as PricingPage } from "./blocks/site/pricing-page.astro";
export { default as Prose } from "./blocks/site/prose.astro";
export { default as SearchBox } from "./blocks/site/search-box.astro";
export { default as SiteHead } from "./blocks/site/site-head.astro";
export { default as SiteLayout } from "./blocks/site/site-layout.astro";
export { default as StatusPanel } from "./blocks/site/status-panel.astro";
export { default as SummaryBox } from "./blocks/site/summary-box.astro";
export { default as TopicChips } from "./blocks/site/topic-chips.astro";
export type {
  AboutEssayData,
  BookStep,
  BookStepsData,
  BookTone,
  Commitment,
  CommitmentsData,
  CompanyIcon,
  ContactDirectData,
  ContactPerson,
  ExperienceRole,
  PersonLink,
  StackDiscipline,
} from "./blocks/site/company-types";
export type {
  PricingBilling,
  PricingCell,
  PricingCompareData,
  PricingFaqData,
  PricingGroup,
  PricingHeroData,
  PricingTier,
} from "./blocks/site/pricing-types";

export { default as BlogIndex } from "./blocks/content/blog-index.astro";
export { default as Checks } from "./blocks/content/checks.astro";
export { default as Byline } from "./blocks/content/byline.astro";
export { default as ContactChannels } from "./blocks/content/contact-channels.astro";
export { default as DocsBlocks } from "./blocks/content/docs-blocks.astro";
export { default as DocsNav } from "./blocks/content/docs-nav.astro";
export { default as DocsPager } from "./blocks/content/docs-pager.astro";
export { default as DocsReference } from "./blocks/content/docs-reference.astro";
export type { DocsBlock, DocsMenuGroup, DocsPageData, DocsSiteData } from "@hmziqrs/brand-core/docs-reference";
export { default as DocsSearch } from "./blocks/content/docs-search.astro";
export { default as DocsTitle } from "./blocks/content/docs-title.astro";
export { default as DocsLayout } from "./blocks/content/docs-layout.astro";
export { default as DocsSidebar } from "./blocks/content/docs-sidebar.astro";
export { default as FaqPage } from "./blocks/content/faq-page.astro";
export { default as FileDrop } from "./components/file-drop.astro";
export { default as FirebaseAnalytics } from "./components/firebase-analytics.astro";
export { default as TweaksInit } from "./components/tweaks-init.astro";
export { default as TweaksPanel } from "./components/tweaks-panel.astro";
export { default as ContactForm } from "./components/contact-form.astro";
export { default as SearchModal } from "./components/search-modal.astro";
export { default as ProjectCard } from "./components/project-card.astro";
export { default as ProviderCard } from "./components/provider-card.astro";
export { default as FeedbackWidget } from "./components/feedback-widget.astro";
export { default as Marquee } from "./components/marquee.astro";
export { default as InstallBlock } from "./blocks/content/install-block.astro";
export { default as InstallPage } from "./blocks/content/install-page.astro";
export { default as DownloadPage } from "./blocks/content/download-page.astro";
export { default as ProjectDetail } from "./blocks/content/project-detail.astro";
export { default as ProjectIndex } from "./blocks/content/project-index.astro";
export { default as ProviderPage } from "./blocks/content/provider-page.astro";
export type { FaqEntry, FaqPageData, FaqPageIntro } from "@hmziqrs/brand-core/faq-search";
export { default as KindTag } from "./blocks/content/kind-tag.astro";
export { default as LegalSection } from "./blocks/content/legal-section.astro";
export { default as LegalPage } from "./blocks/content/legal-page.astro";
export { default as LineTabs } from "./components/line-tabs.astro";
export type { LegalDoc } from "@hmziqrs/brand-core/legal-page";
export { default as RichBlocks } from "./blocks/content/rich-blocks.astro";
export { default as RichText } from "./blocks/content/rich-text.astro";
export type { RichBlock, RichDef, RichLang } from "@hmziqrs/brand-core/rich-blocks";
export { default as MagazineIndex } from "./blocks/content/magazine-index.astro";
export { default as NotFoundPage } from "./blocks/content/not-found-page.astro";
export { default as NotificationList } from "./components/notification-list.astro";
export type { NotFoundPageData } from "@hmziqrs/brand-core/not-found-page";
export { default as PastReleases } from "./blocks/content/past-releases.astro";
export { default as PostArticle } from "./blocks/content/post-article.astro";
export { default as PostCard } from "./blocks/content/post-card.astro";
export { default as PostContents } from "./blocks/content/post-contents.astro";
export { default as PostHeader } from "./blocks/content/post-header.astro";
export { default as PostList } from "./blocks/content/post-list.astro";
export { default as PostMeta } from "./blocks/content/post-meta.astro";
export { default as PullQuote } from "./blocks/content/pull-quote.astro";
export { default as ReleaseDesk } from "./blocks/content/release-desk.astro";
export { default as ReleaseFilters } from "./blocks/content/release-filters.astro";
export { default as ReleaseHead } from "./blocks/content/release-head.astro";
export { default as ReleaseNotes } from "./blocks/content/release-notes.astro";
export { default as ReleasePicture } from "./blocks/content/release-picture.astro";
export { default as ReleaseTimeline } from "./blocks/content/release-timeline.astro";
export { default as Timeline } from "./components/timeline.astro";
export { default as ReleaseTimelinePage } from "./blocks/content/release-timeline-page.astro";
export { default as ShareBar } from "./blocks/content/share-bar.astro";
export { default as TopicCards } from "./blocks/content/topic-cards.astro";
export type {
  Channel,
  ChangeItem,
  ChangeSpots,
  PostBlock,
  PostItem,
  PostSection,
  Release,
  ReleaseLink,
  ReleasePictureInfo,
  SpotState,
  TopicShelf,
  TopicTone,
} from "./blocks/content/types.ts";

export { default as DiagonalHatch } from "./components/diagonal-hatch.astro";
export { default as DotName } from "./components/dot-name.astro";
export { default as MaterialGrid } from "./components/material-grid.astro";
export { default as MaterialWash } from "./components/material-wash.astro";
export { default as MaterialText } from "./components/material-text.astro";
export { default as LiveBentoCard } from "./components/live-bento-card.astro";
export { default as ProductWindow } from "./components/product-window.astro";
export { default as DragWindow } from "./components/drag-window.astro";
export { default as ResolveTitle } from "./components/resolve-title.astro";
export { default as RingField } from "./components/ring-field.astro";
export { default as SceneStage } from "./components/scene-stage.astro";

export { default as AccentTitle } from "./blocks/sections/accent-title.astro";
export { default as BookSteps } from "./blocks/sections/book-steps.astro";
export { default as BrandHero } from "./blocks/sections/brand-hero.astro";
export { default as CommitmentCards } from "./blocks/sections/commitment-cards.astro";
export { default as PersonalHero } from "./blocks/sections/personal-hero.astro";
export type { PersonalSocial } from "./blocks/sections/personal-hero.astro";
export { default as ProductHero } from "./blocks/sections/product-hero.astro";

export { default as DitherName } from "./components/dither-name.astro";
export { default as FitWordmark } from "./components/fit-wordmark.astro";
export { default as FooterColumns } from "./components/footer-columns.astro";
export type { FooterColumn, FooterLink } from "./components/footer-columns.astro";
export { default as FooterFamily } from "./components/footer-family.astro";
export { default as FooterSocials } from "./components/footer-socials.astro";
export { default as FooterBrand } from "./components/footer-brand.astro";
export { default as FooterShell } from "./components/footer-shell.astro";
export { default as FooterBottom } from "./components/footer-bottom.astro";
export { default as Book } from "./components/book.astro";
export { default as DotField } from "./components/dot-field.astro";
export { default as ExperienceRail } from "./components/experience-rail.astro";
export { default as HeatField } from "./components/heat-field.astro";
export { default as PixelName } from "./components/pixel-name.astro";
export { default as VoxelField } from "./components/voxel-field.astro";
export { default as WashGlow } from "./components/wash-glow.astro";

export { default as CalmFooter } from "./blocks/sections/calm-footer.astro";
export { default as DotFooter } from "./blocks/sections/dot-footer.astro";
export { default as GlyphFooter } from "./blocks/sections/glyph-footer.astro";
export { default as HatchFooter } from "./blocks/sections/hatch-footer.astro";
export { default as HeatFooter } from "./blocks/sections/heat-footer.astro";
export { default as MaterialFooter } from "./blocks/sections/material-footer.astro";
export { default as SiteFooter } from "./components/site-footer.astro";
export { default as VoxelFooter } from "./blocks/sections/voxel-footer.astro";

export { default as AppMock } from "./components/app-mock.astro";
export { default as CatalogCard } from "./components/catalog-card.astro";
export type { CatalogItem } from "./components/catalog-card.astro";
export { default as FlowSteps } from "./components/flow-steps.astro";
export type { FlowStep } from "./components/flow-steps.astro";
export { default as LineArt } from "./components/line-art.astro";
export { default as PictureCard } from "./components/picture-card.astro";
export type { PictureItem } from "./components/picture-card.astro";
export { default as PictureGrid } from "./components/picture-grid.astro";
export { default as ProjectRows } from "./components/project-rows.astro";
export type { ProjectRow } from "./components/project-rows.astro";
export { default as ReleaseLoop } from "./components/release-loop.astro";
export type { ReleaseInstaller, ReleaseStep } from "./components/release-loop.astro";
export { default as StatTile } from "./components/stat-tile.astro";
export { default as StepCards } from "./components/step-cards.astro";
export type { StepCard } from "./components/step-cards.astro";
export { default as SurfaceTile } from "./components/surface-tile.astro";
export { default as GlassBand } from "./blocks/sections/glass-band.astro";
export { default as SectionHead } from "./blocks/sections/section-head.astro";

export { default as CatalogSection } from "./blocks/sections/catalog-section.astro";
export { default as PictureSection } from "./blocks/sections/picture-section.astro";
export { default as ProjectsSection } from "./blocks/sections/projects-section.astro";
export { default as StepsSection } from "./blocks/sections/steps-section.astro";
export { default as SurfaceBento } from "./blocks/sections/surface-bento.astro";
export { default as ServicesPage } from "./blocks/sections/services-page.astro";
export { default as Testimonials } from "./blocks/sections/testimonials.astro";
export type { Surface } from "./blocks/sections/surface-bento.astro";
export { createI18nMiddleware } from "./i18n/middleware.ts";
export { localizedAlternates, localizedPath, localizedSitemap } from "@hmziqrs/brand-core/i18n/routing";
export {
  pagesMessages,
  standardContactPage,
  standardFaqIntro,
  standardLegalDocs,
  standardNotFoundPage,
} from "./pages.ts";
export type {
  PagesMessages,
  StandardContactChannel,
  StandardContactChannelId,
  StandardContactPageData,
  StandardLegalExtraSection,
  StandardPagesInput,
  StandardSocials,
} from "./pages.ts";
