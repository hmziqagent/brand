<script lang="ts">
	import { brandkit_app_data_state_loading } from "$paraglide/messages/brandkit_app_data_state_loading.js";
	import { untrack } from "svelte";
	import { delayed } from "$brand/blocks/app/state.svelte.js";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { DataStateProps } from "@hmziqrs/brand-core/props";

	let {
		status,
		isEmpty = false,
		loading,
		error,
		empty,
		delay = 300,
		loadingLabel,
		labels,
		children,
		class: className,
		...rest
	}: DataStateProps & Record<string, unknown> & {
		loading: Snippet;
		error: Snippet;
		empty?: Snippet;
		children: Snippet;
		class?: string;
	} = $props();

	const showSkeleton = delayed(() => status === "pending", untrack(() => delay));
	const loadingText = $derived(loadingLabel ?? labels?.loading ?? brandkit_app_data_state_loading());
</script>

<div
	data-slot="data-state"
	class={cn("min-w-0", className)}
	aria-busy={status === "pending" || undefined}
	{...rest}
>
	{#if status === "error"}
		{@render error()}
	{:else if status === "pending"}
		{#if showSkeleton.current}
			<span class="sr-only" role="status">{loadingText}</span>
			{@render loading()}
		{/if}
	{:else if isEmpty && empty}
		{@render empty()}
	{:else}
		{@render children()}
	{/if}
</div>
