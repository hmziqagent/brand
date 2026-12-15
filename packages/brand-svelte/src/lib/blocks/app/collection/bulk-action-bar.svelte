<script lang="ts">
	import { brandkit_app_bulk_action_bar_label } from "$paraglide/messages/brandkit_app_bulk_action_bar_label.js";
	import { brandkit_app_bulk_action_bar_selected } from "$paraglide/messages/brandkit_app_bulk_action_bar_selected.js";
	import { brandkit_app_bulk_action_bar_select_all } from "$paraglide/messages/brandkit_app_bulk_action_bar_select_all.js";
	import { brandkit_app_bulk_action_bar_clear } from "$paraglide/messages/brandkit_app_bulk_action_bar_clear.js";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import { tick } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { BulkActionBarProps } from "@hmziqrs/brand-core/props";

	let {
		count,
		total,
		allIds,
		onSelectAll,
		onClear,
		labels,
		actions,
		scope,
		class: className,
		...rest
	}: BulkActionBarProps & Record<string, unknown> & {
		onSelectAll?: () => void;
		onClear: () => void;
		actions: import("svelte").Snippet;
		scope?: HTMLElement | string;
		class?: string;
	} = $props();

	let barRef = $state<HTMLElement | null>(null);
	let clearRef = $state<HTMLButtonElement | null>(null);

	async function selectAll() {
		onSelectAll?.();
		await tick();
		if (document.activeElement && !barRef?.contains(document.activeElement)) clearRef?.focus();
	}

	const frameSelector = '[data-slot="app-table-frame"]';

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== "Escape" || count === 0) return;
		const focused = document.activeElement;
		if (!focused) return;
		const scoped = typeof scope === "string" ? document.querySelector(scope) : (scope ?? barRef?.closest(frameSelector) ?? null);
		if (barRef?.contains(focused) || (scoped ? scoped.contains(focused) : focused.closest(frameSelector))) {
			event.preventDefault();
			onClear();
		}
	}
	const locale = brandLocale();
	const text = $derived({
		label: labels?.label ?? brandkit_app_bulk_action_bar_label(),
		clear: labels?.clear ?? brandkit_app_bulk_action_bar_clear(),
		selected: (n: number) => labels?.selected?.(n) ?? brandkit_app_bulk_action_bar_selected({ count: n }),
		selectAll: (formatted: string, n: number) => labels?.selectAll?.(formatted, n) ?? brandkit_app_bulk_action_bar_select_all({ count: n, total: formatted }),
	});
</script>

<svelte:window onkeydown={onKeydown} />

<div
	bind:this={barRef}
	data-slot="bulk-action-bar"
	data-total={total}
	data-all-ids={allIds?.join(",")}
	role="toolbar"
	aria-label={text.label}
	class={cn("flex min-h-14 flex-wrap items-center gap-2 rounded-card border border-border bg-muted px-3 py-2", className)}
	{...rest}
>
	<p class="text-sm font-medium whitespace-nowrap" role="status">{text.selected(count)}</p>
	{#if total !== undefined}
		<button
			type="button"
			onclick={selectAll}
			hidden={count >= total}
			class="rounded-control text-sm whitespace-nowrap text-muted-foreground underline-offset-4 outline-none transition-colors hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			{text.selectAll(formatNumber(total, locale), total)}
		</button>
	{/if}
	<span class="flex flex-wrap items-center gap-2 sm:ms-auto">
		{@render actions()}
	</span>
	<button
		bind:this={clearRef}
		type="button"
		onclick={onClear}
		class="rounded-control text-sm whitespace-nowrap text-muted-foreground underline-offset-4 outline-none transition-colors hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
	>
		{text.clear}
	</button>
</div>
