<script lang="ts">
	import { brandkit_common_next } from "$paraglide/messages/brandkit_common_next.js";
	import { brandkit_kit_pagination_next_page } from "$paraglide/messages/brandkit_kit_pagination_next_page.js";
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { buttonVariants } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		...restProps
	}: PaginationPrimitive.NextButtonProps & { labels?: Partial<{ next: string; nextPage: string }> } = $props();
</script>

<PaginationPrimitive.NextButton
	bind:ref
	aria-label={labels?.nextPage ?? brandkit_kit_pagination_next_page()}
	class={cn(buttonVariants({ variant: "ghost", size: "default" }), "pe-2!", className)}
	{...restProps}
>
	<span class="hidden sm:block">{labels?.next ?? brandkit_common_next()}</span>
	<ChevronRightIcon data-icon="inline-end" class="lucide cn-rtl-flip" />
</PaginationPrimitive.NextButton>
