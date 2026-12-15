<script lang="ts">
	import { brandkit_app_detail_list_not_set } from "$paraglide/messages/brandkit_app_detail_list_not_set.js";
	import CopyButton from "$brand/components/copy-button.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { DetailItem } from "./types.js";
	import type { DetailListProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		labels,
		layout = "rows",
		columns = 2,
		class: className,
		...rest
	}: DetailListProps & {
		items: DetailItem[];
		class?: string;
	} & Record<string, unknown> = $props();

	const gridColumns = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;
	const text = $derived({
		notSet: labels?.notSet ?? brandkit_app_detail_list_not_set(),
	});
</script>

{#snippet labelOf(item: DetailItem)}
	<dt class={cn("text-sm text-muted-foreground", layout === "rows" && "w-40 shrink-0")}>
		{#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
	</dt>
{/snippet}

{#snippet valueText(item: DetailItem)}
	{#if item.value === undefined}
		{text.notSet}
	{:else if typeof item.value === "string"}
		{item.value}
	{:else}
		{@render item.value()}
	{/if}
{/snippet}

{#snippet valueOf(item: DetailItem)}
	<dd
		class={cn(
			"min-w-0 text-sm [overflow-wrap:anywhere]",
			item.mono && "font-mono",
			item.value === undefined && "text-muted-foreground",
		)}
	>
		{#if item.copy}
			<span class="flex flex-wrap items-center gap-2">
				<span class="min-w-0">{@render valueText(item)}</span>
				<CopyButton text={item.copy} class="size-6" />
			</span>
		{:else}
			{@render valueText(item)}
		{/if}
	</dd>
{/snippet}

{#if layout === "grid"}
	<dl data-slot="detail-list" class={cn("grid grid-cols-1 gap-x-8", gridColumns[columns], className)} {...rest}>
		{#each items as item}
			<div class="flex flex-col gap-1 py-4">
				{@render labelOf(item)}
				{@render valueOf(item)}
			</div>
		{/each}
	</dl>
{:else}
	<dl data-slot="detail-list" class={cn("flex flex-col divide-y divide-border", className)} {...rest}>
		{#each items as item}
			<div class="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
				{@render labelOf(item)}
				{@render valueOf(item)}
			</div>
		{/each}
	</dl>
{/if}
