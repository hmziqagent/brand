<script lang="ts">
	import { brandkit_common_next } from "$paraglide/messages/brandkit_common_next.js";
	import { brandkit_kit_pagination_next_page } from "$paraglide/messages/brandkit_kit_pagination_next_page.js";
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { cn } from "$brand/brand-utils.js";
	import { buttonVariants } from "../button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		...restProps
	}: PaginationPrimitive.NextButtonProps & { labels?: Partial<{ next: string; nextPage: string }> } = $props();
</script>

{#snippet Fallback()}
	<span>{labels?.next ?? brandkit_common_next()}</span>
	<ChevronRightIcon class={cn("lucide cn-rtl-flip size-4", className)} />
{/snippet}

<PaginationPrimitive.NextButton
	bind:ref
	aria-label={labels?.nextPage ?? brandkit_kit_pagination_next_page()}
	class={cn(buttonVariants({ variant: "ghost" }), "pe-2!", className)}
	{...restProps}
>
	{#if children}
		{@render children?.()}
	{:else}
		{@render Fallback()}
	{/if}
</PaginationPrimitive.NextButton>
