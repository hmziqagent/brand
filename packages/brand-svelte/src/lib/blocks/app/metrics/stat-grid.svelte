<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { StatGridProps } from "@hmziqrs/brand-core/props";

	let {
		columns = 4,
		children,
		class: className,
		...rest
	}: StatGridProps & { children: Snippet; class?: string } & Record<string, unknown> = $props();

	const counts: Record<2 | 3 | 4, string> = {
		2: "sm:grid-cols-2",
		3: "sm:grid-cols-3",
		4: "sm:grid-cols-4",
	};
</script>

<div data-slot="stat-grid" class={cn("grid grid-cols-2 gap-3", counts[columns], className)} {...rest}>
	{@render children()}
</div>
