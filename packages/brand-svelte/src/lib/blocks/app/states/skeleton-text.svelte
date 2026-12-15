<script lang="ts">
	import type { SkeletonTextProps } from "@hmziqrs/brand-core/props";
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		lines = 3,
		class: className,
		...rest
	}: SkeletonTextProps & { class?: string } = $props();
</script>

<div data-slot="skeleton-text" class={cn("flex flex-col gap-3", className)} aria-hidden="true" {...rest}>
	{#each Array.from({ length: lines }) as _, at}
		<Skeleton class={cn("h-4", at === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
	{/each}
</div>
