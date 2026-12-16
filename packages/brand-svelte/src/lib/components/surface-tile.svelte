<script lang="ts">
	import type { Snippet } from "svelte";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { cn } from "$brand/brand-utils.js";
	import type { SurfaceTileProps } from "@hmziqrs/brand-core/props";
	import ShaderMaterial from "./shader-material.svelte";
	import Tag from "./tag.svelte";

	let {
		preset,
		title,
		body,
		tag,
		href = "#",
		art,
		class: className,
		...rest
	}: SurfaceTileProps & { art: Snippet; class?: string } = $props();

</script>

<a
	{href}
	data-slot="surface-tile"
	class={cn("group/surface relative isolate flex min-w-0 flex-col overflow-hidden rounded-card p-2 ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/60", className)}
	{...rest}>
	<span aria-hidden="true" data-surface-material class="absolute -inset-[8%] -z-10">
		<ShaderMaterial {preset} rendering="image" controls={false} sizes="(min-width: 1024px) 40vw, 100vw" class="absolute inset-0" />
	</span>
	<span class="relative flex min-h-0 flex-1 items-center justify-center px-4 py-6 sm:px-8">
		<span data-surface-art class="block w-full">
			{@render art()}
		</span>
	</span>
	<span class="relative flex items-start justify-between gap-4 rounded-card-inner bg-background p-4">
		<span class="min-w-0">
			<span class="block text-lg font-medium text-foreground">{title}</span>
			<span class="mt-1 block text-sm text-foreground/80">{body}</span>
		</span>
		<span class="flex shrink-0 items-center gap-2">
			{#if tag}<Tag class="hidden sm:inline-flex">{tag}</Tag>{/if}
			<span class="grid size-8 place-items-center rounded-full text-foreground ring-1 ring-foreground/15 transition-[background-color,color] duration-500 group-hover/surface:bg-primary group-hover/surface:text-primary-foreground motion-reduce:transition-none"><ArrowUpRight class="lucide size-4" /></span>
		</span>
	</span>
</a>
