<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Marker from "$brand/components/marker.svelte";
	import type { Snippet } from "svelte";
	import type { BulletsProps } from "@hmziqrs/brand-core/props";

	let { items, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & Omit<BulletsProps, "items"> & { items: (Snippet | string)[]; class?: string } = $props();
</script>

<ul {...rest} data-slot="bullets" class={cn("flex flex-col gap-3", className)}>
	{#each items as item, i (i)}
		<li class="grid grid-cols-[0.5rem_minmax(0,1fr)] items-baseline gap-3">
			<Marker class="-translate-y-[0.1em] text-brand-ink" />
			{#if typeof item === "string"}{item}{:else}<span>{@render item()}</span>{/if}
		</li>
	{/each}
</ul>
