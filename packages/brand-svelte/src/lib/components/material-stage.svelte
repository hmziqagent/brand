<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { shaderLooks } from "@hmziqrs/brand-core/shaders/catalog";
	import { materialFor } from "@hmziqrs/brand-core/shaders/materials";
	import ShaderMaterial from "./shader-material.svelte";
	import type { Snippet } from "svelte";

	import type { MaterialStageProps } from "@hmziqrs/brand-core/props";

	let {
		preset,
		seed = "",
		window = "solid",
		title,
		padding = "md",
		named = false,
		animated = false,
		sizes = "(min-width: 1024px) 60vw, 100vw",
		class: className,
		children,
		...rest
	}: MaterialStageProps & { class?: string; children: Snippet } = $props();

	const material = $derived(preset ?? materialFor(seed));
	const materialName = $derived(shaderLooks.find((look) => look.id === material)?.name ?? material);
	const pad = { sm: "p-3 sm:p-6", md: "p-4 sm:p-8 md:p-12", lg: "p-6 sm:p-12 md:p-16" } as const;
</script>

{#snippet frame()}
	{#if title}<div class="flex items-center border-b px-4 py-3 text-xs text-muted-foreground">{title}</div>{/if}
	<div class="min-w-0">{@render children()}</div>
{/snippet}

<div data-slot="material-stage" class={cn("relative isolate overflow-hidden rounded-card ring-1 ring-foreground/10", pad[padding], className)} {...rest}>
	<ShaderMaterial preset={material} rendering={animated ? "live" : "image"} {animated} controls={animated} {sizes} class="absolute inset-0 -z-10" />
	{#if named}<span class="absolute top-3 start-3 rounded-full border bg-background px-3 py-1 text-xs">{materialName}</span>{/if}
	{#if window === "none"}
		{@render children()}
	{:else}
		<div class={cn("overflow-hidden rounded-overlay border bg-background shadow-overlay", animated && "mb-12")}>{@render frame()}</div>
	{/if}
</div>
