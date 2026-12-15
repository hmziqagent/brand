<script lang="ts">
	import { Row } from "$brand/ui/table/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { TableStateRowProps } from "@hmziqrs/brand-core/props";

	let {
		colSpan,
		class: className,
		children,
		...rest
	}: TableStateRowProps & { class?: string; children: import("svelte").Snippet } & Record<string, unknown> = $props();
</script>

<Row data-slot="table-state-row" class={cn("hover:bg-transparent", className)} {...rest}>
	<td colspan={colSpan} class="p-0">
		{@render children()}
	</td>
</Row>
