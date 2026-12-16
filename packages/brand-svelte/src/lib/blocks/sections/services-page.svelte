<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ServicesPageProps } from "@hmziqrs/brand-core/props";
	import { measure, focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_services_nav_label } from "$paraglide/messages/brandkit_kit_services_nav_label.js";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import CatalogCard from "$brand/components/catalog-card.svelte";

	let {
		title,
		accent,
		lede,
		sections,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ServicesPageProps & { class?: string } = $props();

	const navLabel = $derived(labels?.navLabel ?? brandkit_kit_services_nav_label());
	const chip = cn("inline-flex h-8 items-center justify-center rounded-pill bg-background px-3 text-sm font-medium ring-1 ring-foreground/15 transition-colors hover:bg-foreground/5", focusRing);
</script>

<div {...rest} data-slot="services-page" class={cn("flex min-w-0 flex-col gap-12", className)}>
	<PageIntro {title} {accent} {lede} />
	<nav aria-label={navLabel} class="sticky top-24 z-10 flex flex-wrap gap-2">
		{#each sections as section (section.id)}<a href={`#${section.id}`} class={chip}>{section.title}</a>{/each}
	</nav>
	{#each sections as section (section.id)}
		<SectionBlock id={section.id} pad="none" title={section.title} accent={section.accent} lede={section.lede} layout="stack">
			{#if section.paragraphs && section.paragraphs.length > 0}
				<Prose size="page" class={measure}>
					{#each section.paragraphs as paragraph, pa (pa)}<p>{paragraph}</p>{/each}
				</Prose>
			{/if}
			{#if section.items && section.items.length > 0}
				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{#each section.items as item (item.id)}<CatalogCard {item} />{/each}
				</div>
			{/if}
		</SectionBlock>
	{/each}
</div>