<script lang="ts">
	import { brandkit_common_previous } from "$paraglide/messages/brandkit_common_previous.js";
	import { brandkit_kit_pagination_previous_page } from "$paraglide/messages/brandkit_kit_pagination_previous_page.js";
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import { cn } from "$brand/brand-utils.js";
	import { buttonVariants } from "../button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		...restProps
	}: PaginationPrimitive.PrevButtonProps & { labels?: Partial<{ previous: string; previousPage: string }> } = $props();
</script>

{#snippet Fallback()}
	<ChevronLeftIcon class={cn("lucide cn-rtl-flip size-4", className)} />
	<span>{labels?.previous ?? brandkit_common_previous()}</span>
{/snippet}

<PaginationPrimitive.PrevButton
	bind:ref
	aria-label={labels?.previousPage ?? brandkit_kit_pagination_previous_page()}
	class={cn(buttonVariants({ variant: "ghost" }), "ps-2!", className)}
	{...restProps}
>
	{#if children}
		{@render children?.()}
	{:else}
		{@render Fallback()}
	{/if}
</PaginationPrimitive.PrevButton>
