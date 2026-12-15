<script lang="ts">
	import { brandkit_kit_pagination_more_pages } from "$paraglide/messages/brandkit_kit_pagination_more_pages.js";
	import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
	import { cn, type WithElementRef, type WithoutChildren } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		...restProps
	}: WithoutChildren<WithElementRef<HTMLAttributes<HTMLSpanElement>>> & { labels?: Partial<{ morePages: string }> } = $props();
</script>

<span
	bind:this={ref}
	aria-hidden="true"
	data-slot="pagination-ellipsis"
	class={cn("size-9 items-center justify-center [&_svg:not([class*='size-'])]:size-4 flex items-center justify-center", className)}
	{...restProps}
>
	<MoreHorizontalIcon class="lucide" />
	<span class="sr-only">{labels?.morePages ?? brandkit_kit_pagination_more_pages()}</span>
</span>
