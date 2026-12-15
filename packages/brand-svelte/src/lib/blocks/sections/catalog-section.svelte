<script lang="ts">
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import type { HTMLAttributes } from "svelte/elements";
	import "@fontsource/doto/600.css";
	import type { Snippet } from "svelte";
	import type { CatalogSectionProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import CatalogCard from "$brand/components/catalog-card.svelte";
	import Tag from "$brand/components/tag.svelte";

	let {
		title,
		accent,
		tags = [],
		lede,
		items,
		picked = $bindable(),
		onpick,
		id,
		children,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & CatalogSectionProps & {
		children?: Snippet;
		class?: string;
	} = $props();

	const uid = $props.id();
	const headId = $derived(`${id ?? uid}-title`);
	const parts = $derived(splitAccent(title, accent));

	function pick(value: string) {
		picked = value;
		onpick?.(value);
	}
</script>

<SectionBlock {...rest} {id} data-slot="catalog-section" aria-labelledby={headId} class={cn("overflow-x-clip", className)}>
	{#snippet head()}
		<div class="flex flex-col gap-8">
			<h2 id={headId} class="font-sans text-display font-medium text-balance text-foreground">
				{parts.lead}{#if parts.hit}<em class="[font-family:Doto,Noto_Sans_Arabic_Variable,ui-monospace,monospace] text-[1.02em] font-semibold text-(--brand-display) not-italic">{parts.hit}</em>{/if}{parts.tail}
			</h2>
			{#if tags.length || lede}
				<div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
					<div class="flex flex-wrap gap-2">
						{#each tags as t, i (i)}<Tag tone={t.tone}>{t.label}</Tag>{/each}
					</div>
					{#if lede}<p class="max-w-[30rem] text-lg text-foreground">{lede}</p>{/if}
				</div>
			{/if}
		</div>
	{/snippet}
	<div data-catalog class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		{#each items as item (item.id)}<CatalogCard {item} picked={picked === item.id} onpick={pick} />{/each}
	</div>
	{@render children?.()}
</SectionBlock>
