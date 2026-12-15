<script lang="ts">
	import { brandkit_common_more } from "$paraglide/messages/brandkit_common_more.js";
	import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
	import { cn, type WithElementRef, type WithoutChildren } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		...restProps
	}: WithoutChildren<WithElementRef<HTMLAttributes<HTMLSpanElement>>> & { labels?: Partial<{ more: string }> } = $props();
</script>

<span
	bind:this={ref}
	data-slot="breadcrumb-ellipsis"
	role="presentation"
	aria-hidden="true"
	class={cn("size-5 [&>svg]:size-4 flex items-center justify-center", className)}
	{...restProps}
>
	<MoreHorizontalIcon class="lucide" />
	<span class="sr-only">{labels?.more ?? brandkit_common_more()}</span>
</span>
