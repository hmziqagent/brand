<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import IconTile from "$brand/components/icon-tile.svelte";
	import CornerRings from "$brand/components/corner-rings.svelte";
	import Scene from "$brand/components/scene.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import type { CommitmentCardsProps } from "@hmziqrs/brand-core/props";
	import type { CommitmentsData } from "$brand/blocks/site/company-types.js";

	let { data, accent = true, numbered = true, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class" | "title"> & CommitmentCardsProps & { data: CommitmentsData; class?: string } = $props();
</script>

<SectionBlock {...rest} data-slot="commitment-cards" pad="none" title={data.title} layout="stack" class={className}>
	<ol class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.items as item, i (i)}
			{@const lead = accent && i === 0}
			<li class={cn("relative isolate flex min-h-[14rem] min-w-0 flex-col overflow-hidden rounded-card p-6 sm:min-h-[17rem] sm:p-8", lead ? "band-brand" : "ring-1 ring-foreground/10")}>
				{#if lead}<CornerRings seed={data.seed} color="var(--on-brand)" class="-z-10 w-1/2 opacity-60 [&_circle]:[stroke-width:0.5]" />{/if}
				<span class="flex items-start justify-between gap-3">
					{#if item.emblem}<Scene kind="emblem" seed={item.n} settings={{ shape: item.emblem }} controls={false} class="-m-4 size-32 shrink-0 sm:size-36" />{:else if item.icon}<IconTile class="size-11 rounded-control"><item.icon class="lucide size-5" /></IconTile>{/if}
					{#if numbered}<span class="text-sm font-medium text-foreground/75 tabular-nums">{item.n}</span>{/if}
				</span>
				<h3 class="mt-auto pt-12 text-xl font-medium text-foreground">{item.title}</h3>
				{#if item.body}<p class="mt-3 text-base text-foreground/85">{item.body}</p>{/if}
			</li>
		{/each}
	</ol>
</SectionBlock>
