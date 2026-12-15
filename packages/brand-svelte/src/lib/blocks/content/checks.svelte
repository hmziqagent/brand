<script lang="ts">
	import Marker from "$brand/components/marker.svelte";
	import type { ChecksProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";

	let { items, class: className, ...rest }: ChecksProps & Omit<HTMLAttributes<HTMLElement>, "class"> & { class?: string } = $props();
</script>

<ul {...rest} data-slot="checks" class={cn("flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground", className)}>
	{#each items as t, ti (ti)}
		<li class="inline-flex items-center gap-2">
			<Marker filled class="text-success" />
			{t}
		</li>
	{/each}
</ul>
