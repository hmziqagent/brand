<script lang="ts">
	import { brandkit_kit_pagination_label } from "$paraglide/messages/brandkit_kit_pagination_label.js";
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		count = 0,
		perPage = 10,
		page = $bindable(1),
		siblingCount = 1,
		...restProps
	}: PaginationPrimitive.RootProps & { labels?: Partial<{ label: string }> } = $props();
</script>

<PaginationPrimitive.Root
	bind:ref
	bind:page
	role="navigation"
	aria-label={labels?.label ?? brandkit_kit_pagination_label()}
	data-slot="pagination"
	{count}
	{perPage}
	{siblingCount}
	class={cn("mx-auto flex w-full justify-center", className)}
	{...restProps}
/>
