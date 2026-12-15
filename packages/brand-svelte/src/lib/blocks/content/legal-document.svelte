<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { isoDate } from "@hmziqrs/brand-core/format";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_legal_updated } from "$paraglide/messages/brandkit_kit_legal_updated.js";
	import { brandkit_kit_legal_contents } from "$paraglide/messages/brandkit_kit_legal_contents.js";
	import { brandkit_kit_legal_summary } from "$paraglide/messages/brandkit_kit_legal_summary.js";
	import { brandkit_kit_legal_questions } from "$paraglide/messages/brandkit_kit_legal_questions.js";
	import { brandkit_kit_legal_history } from "$paraglide/messages/brandkit_kit_legal_history.js";
	import { legalContents, legalSectionIds } from "@hmziqrs/brand-core/legal-page";
	import type { LegalDocumentProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import Section from "$brand/blocks/site/section.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import SummaryBox from "$brand/blocks/site/summary-box.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import CtaPanel from "$brand/blocks/content/cta-panel.svelte";
	import PostContents from "$brand/blocks/content/post-contents.svelte";
	import LegalSection from "$brand/blocks/content/legal-section.svelte";
	import RichBlocks from "$brand/blocks/content/rich-blocks.svelte";

	let {
		doc,
		lede,
		note,
		labels,
		nav,
		aside,
		after,
		class: className,
		...rest
	}: LegalDocumentProps &
		Omit<HTMLAttributes<HTMLElement>, keyof LegalDocumentProps | "class" | "title"> & {
			class?: string;
			nav?: Snippet;
			aside?: Snippet;
			after?: Snippet;
		} = $props();

	const site = brandSite();
	const locale = brandLocale();
	const updatedLabel = $derived(labels?.updated ?? brandkit_kit_legal_updated());
	const contentsLabel = $derived(labels?.contents ?? brandkit_kit_legal_contents());
	const summaryLabel = $derived(labels?.summary ?? brandkit_kit_legal_summary());
	const questionsLabel = $derived(labels?.questions ?? brandkit_kit_legal_questions());
	const historyLabel = $derived(labels?.history ?? brandkit_kit_legal_history());
	const contents = $derived(legalContents(doc));
	const sectionIds = $derived(legalSectionIds(doc));
	const external = (href: string) => site.isExternal(href);
	const closing = $derived(Boolean(doc.ask || doc.close || doc.history || aside));
</script>

<Section data-slot="legal-document" data-doc={doc.id || undefined} class={className} {...rest}>
	<PageIntro title={doc.title} accent={doc.accent} {lede} {note}>
		<p data-slot="legal-document-updated" class={recipes.type.small}>{updatedLabel} <bdi><time datetime={isoDate(doc.updated)}>{site.date(doc.updated, locale)}</time></bdi></p>
	</PageIntro>
	{@render nav?.()}
	<div class={cn("flex flex-col gap-12", recipes.rail)}>
		<div class="min-w-0">
			<PostContents items={contents} variant="rail" numbered label={contentsLabel} class="lg:sticky lg:top-[calc(var(--nav-h,0px)+2rem)]" />
		</div>
		<div class="flex min-w-0 flex-col gap-12">
			{#if doc.lede}<SummaryBox label={summaryLabel}>{doc.lede}</SummaryBox>{/if}
			{#if doc.preamble && doc.preamble.length > 0}
				<Prose size="page" data-slot="legal-document-preamble">
					<RichBlocks blocks={doc.preamble} />
				</Prose>
			{/if}
			<article class="flex min-w-0 flex-col gap-12">
				{#each doc.sections as s, i (sectionIds[i])}
					<LegalSection n={i + 1} title={s.title} headingId={sectionIds[i]}>
						<Prose size="page">
							<RichBlocks blocks={s.blocks} />
						</Prose>
					</LegalSection>
				{/each}
			</article>
			{#if closing}
				<aside data-slot="legal-document-questions" aria-label={questionsLabel} class="flex w-full flex-col gap-4 border-t pt-8">
					<CtaPanel title={questionsLabel} line={doc.ask}>
						{#snippet actions()}
							{#if doc.close}
								<ButtonLink
									href={doc.close.href}
									variant="outline"
									target={doc.close.external || external(doc.close.href) ? "_blank" : undefined}
									rel={doc.close.external || external(doc.close.href) ? "noopener noreferrer" : undefined}
								>
									{doc.close.label}
								</ButtonLink>
							{/if}
							{@render aside?.()}
						{/snippet}
					</CtaPanel>
					{#if doc.history}
						<a
							href={doc.history}
							target={external(doc.history) ? "_blank" : undefined}
							rel={external(doc.history) ? "noopener noreferrer" : undefined}
							class={cn("inline-flex w-fit items-center gap-1 rounded-control text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline", recipes.focusRing)}
						>
							{historyLabel}
							{#if external(doc.history)}<ArrowUpRight class="size-4" aria-hidden="true" />{/if}
						</a>
					{/if}
				</aside>
			{/if}
		</div>
	</div>
</Section>
{@render after?.()}
