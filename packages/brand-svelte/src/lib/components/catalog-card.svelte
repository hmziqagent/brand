<script lang="ts" module>
	export type { CatalogItem } from "@hmziqrs/brand-core/data";
</script>

<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { CatalogCardProps } from "@hmziqrs/brand-core/props";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import BrandIcon from "./brand-icon.svelte";
	import Tag from "./tag.svelte";
	import ListRow from "./list-row.svelte";

	let {
		item,
		picked = false,
		onpick,
		class: className,
		...rest
	}: CatalogCardProps & Omit<HTMLButtonAttributes, keyof CatalogCardProps | "children" | "onclick"> & { class?: string } = $props();
</script>

<button
	type="button"
	data-slot="catalog-card"
	data-value={item.id}
	aria-pressed={picked ? "true" : "false"}
	aria-label={item.label}
	class={cn(
		"group flex min-h-[13.5rem] min-w-0 flex-col gap-6 rounded-card p-6 text-start ring-1 ring-foreground/10 transition-shadow duration-200 outline-none hover:ring-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:not-focus-visible:ring-2 aria-pressed:not-focus-visible:ring-primary motion-reduce:transition-none",
		className,
	)}
	{...rest}
	onclick={() => onpick?.(item.id)}
>
	<span class="flex items-center justify-between gap-3">
		<span class="grid size-10 shrink-0 place-items-center rounded-full text-base text-foreground ring-1 ring-foreground/15 transition-colors group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground group-aria-pressed:ring-primary">
			{#if item.icon}
				<BrandIcon icon={item.icon} class="size-[1em]" />
			{:else if item.letter}
				<span aria-hidden="true" class="inline-grid size-[1em] shrink-0 place-items-center font-mono text-[0.9em] leading-none font-semibold">{item.letter}</span>
			{/if}
		</span>
		{#if item.tag}<Tag tone="brand">{item.tag}</Tag>{/if}
	</span>
	<span class="flex flex-col gap-1">
		<span class="text-xl font-medium text-foreground [overflow-wrap:anywhere]">{item.title}</span>
		{#if item.line}<span class="text-sm text-foreground/80">{item.line}</span>{/if}
	</span>
	{#if item.rows?.length}
		<span class="mt-auto flex flex-col gap-2 text-sm">
			{#each item.rows as row, i (i)}
				<ListRow as="span" class="text-sm">
					{#snippet title()}<span class="text-foreground/75">{row.label}</span>{/snippet}
					{#snippet actions()}<Tag class="min-w-0 shrink truncate tabular-nums">{row.value}</Tag>{/snippet}
				</ListRow>
			{/each}
		</span>
	{/if}
</button>
