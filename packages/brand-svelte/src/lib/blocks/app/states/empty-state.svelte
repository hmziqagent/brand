<script lang="ts">
	import Inbox from "@lucide/svelte/icons/inbox";
	import * as Empty from "$brand/ui/empty/index.js";
	import IconTile from "$brand/components/icon-tile.svelte";
	import Rings from "$brand/components/rings.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { EmptyStateProps } from "@hmziqrs/brand-core/props";
	import type { Icon } from "$brand/blocks/app/shell/types.js";

	let {
		icon,
		art = "icon",
		seed = "sightline",
		title,
		as: Title = "p",
		lede,
		description,
		actions,
		size = "page",
		class: className,
		...rest
	}: Omit<EmptyStateProps, "title" | "description"> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof EmptyStateProps> & {
			icon?: Icon;
			title: string | Snippet;
			description?: string | Snippet;
			actions?: Snippet;
			class?: string;
		} = $props();

	const isRings = $derived(art === "rings");
	const showIcon = $derived(art === "icon");
	const Art = $derived(icon ?? Inbox);

	const sizes = {
		page: "gap-4 py-16",
		section: "gap-3 py-12",
		compact: "gap-3 py-6",
	} as const;
	const titleSizes = {
		page: "text-lg font-medium",
		section: "text-base font-medium",
		compact: "text-sm font-medium",
	} as const;
</script>

<Empty.Root
	data-slot="empty-state"
	class={cn("rounded-none p-0", isRings && "flex-row text-start", sizes[size], className)}
	{...rest}
>
	{#if isRings}
		<div class="w-20 shrink-0 opacity-50" aria-hidden="true">
			<Rings {seed} />
		</div>
	{:else if showIcon}
		<IconTile>
			<Art class="lucide" />
		</IconTile>
	{/if}
	<Empty.Header class={cn("min-w-0 max-w-sm", isRings && "items-start text-start")}>
		<svelte:element this={Title} class={titleSizes[size]}>
			{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
		</svelte:element>
		{#if lede}
			<p class="text-sm text-muted-foreground">{lede}</p>
		{:else if description}
			<p class="text-sm text-muted-foreground">
				{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
			</p>
		{/if}
		{#if actions}
			<Empty.Content class={cn("w-auto max-w-full flex-row flex-wrap gap-2", isRings ? "justify-start" : "justify-center")}>
				{@render actions()}
			</Empty.Content>
		{/if}
	</Empty.Header>
</Empty.Root>
