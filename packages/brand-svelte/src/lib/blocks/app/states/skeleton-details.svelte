<script lang="ts">
	import type { SkeletonDetailsProps } from "@hmziqrs/brand-core/props";
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		rows = 4,
		class: className,
		...rest
	}: SkeletonDetailsProps & { class?: string } = $props();
</script>

<div data-slot="skeleton-details" class={cn("flex flex-col divide-y divide-border", className)} aria-hidden="true" {...rest}>
	{#each Array.from({ length: rows }) as _}
		<div class="flex items-center justify-between gap-6 py-4">
			<Skeleton class="h-4 w-28 shrink-0" />
			<Skeleton class="h-4 w-44" />
		</div>
	{/each}
</div>
