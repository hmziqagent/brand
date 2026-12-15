<script lang="ts">
	import type { SkeletonTableProps } from "@hmziqrs/brand-core/props";
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		rows = 5,
		columns = ["40%", "20%", "20%", "20%"],
		class: className,
		...rest
	}: SkeletonTableProps & { class?: string } = $props();

	const tracks = $derived(`grid-template-columns: ${columns.join(" ")}`);
</script>

<div data-slot="skeleton-table" class={cn("overflow-hidden rounded-card border border-border", className)} aria-hidden="true" {...rest}>
	<div class="grid gap-4 border-b border-border px-4 py-3" style={tracks}>
		{#each columns as _}
			<Skeleton class="h-4" />
		{/each}
	</div>
	{#each Array.from({ length: rows }) as _}
		<div class="grid gap-4 border-b border-border px-4 py-4 last:border-b-0" style={tracks}>
			{#each columns as _}
				<Skeleton class="h-4" />
			{/each}
		</div>
	{/each}
</div>
