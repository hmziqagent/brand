<script lang="ts">
	import { brandkit_common_previous } from "$paraglide/messages/brandkit_common_previous.js";
	import { brandkit_kit_pagination_previous_page } from "$paraglide/messages/brandkit_kit_pagination_previous_page.js";
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import { buttonVariants } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		...restProps
	}: PaginationPrimitive.PrevButtonProps & { labels?: Partial<{ previous: string; previousPage: string }> } = $props();
</script>

<PaginationPrimitive.PrevButton
	bind:ref
	aria-label={labels?.previousPage ?? brandkit_kit_pagination_previous_page()}
	class={cn(
		buttonVariants({ variant: "ghost", size: "default" }),
		"ps-2!",
		className
	)}
	{...restProps}
>
	<ChevronLeftIcon data-icon="inline-start" class="lucide cn-rtl-flip" />
	<span class="hidden sm:block">{labels?.previous ?? brandkit_common_previous()}</span>
</PaginationPrimitive.PrevButton>
