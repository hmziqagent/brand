<script lang="ts">
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import { Row } from "$brand/ui/table/index.js";
	import type { TableSkeletonRowsProps } from "@hmziqrs/brand-core/props";

	let {
		rows = 5,
		columns,
		class: className,
		...rest
	}: TableSkeletonRowsProps & { class?: string } = $props();

	const widths = $derived(columns.map((width) => `width: ${width}`));
</script>

{#each Array.from({ length: rows }) as _, row (row)}
	<Row data-slot="table-skeleton-rows" class={className} aria-hidden="true" {...rest}>
		{#each widths as width, column (column)}
			<td style={width} class="px-4 py-4">
				<Skeleton class="h-4 w-full" />
			</td>
		{/each}
	</Row>
{/each}
