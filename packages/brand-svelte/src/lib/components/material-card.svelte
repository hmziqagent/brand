<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { shaderLooks } from "@hmziqrs/brand-core/shaders/catalog";
	import { materialFor } from "@hmziqrs/brand-core/shaders/materials";
	import ShaderMaterial from "./shader-material.svelte";
	import Glass from "./glass.svelte";
	import type { Snippet } from "svelte";

	import type { MaterialCardProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		preset,
		seed,
		body,
		footer,
		href,
		named = false,
		animated = false,
		sizes = "(min-width: 1024px) 33vw, 100vw",
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & MaterialCardProps & { body?: Snippet | string; footer?: Snippet; class?: string } = $props();

	const material = $derived(preset ?? materialFor(seed ?? title));
	const materialName = $derived(shaderLooks.find((look) => look.id === material)?.name ?? material);
	const rendering = $derived(animated ? "live" : "image");
</script>

{#snippet surface(extra: string)}
	<ShaderMaterial preset={material} {rendering} animated={rendering === "live"} {sizes} controls={rendering === "live"} class={extra} />
{/snippet}

{#snippet chip()}
	{#if named}<Glass variant="clear" as="span" class="pointer-events-none absolute top-3 start-3 rounded-full px-3 py-1 text-xs">{materialName}</Glass>{/if}
{/snippet}

{#snippet words()}
	<h3 class="text-lg font-medium text-balance">
		{#if href}<a {href} class="outline-none group-hover/material:underline group-hover/material:underline-offset-4 after:absolute after:inset-0 after:z-10 after:rounded-[inherit]">{title}</a>{:else}{title}{/if}
	</h3>
	{#if body}<p class="text-sm text-foreground/85">{#if typeof body === "string"}{body}{:else}{@render body()}{/if}</p>{/if}
	{#if footer}<div class="mt-auto pt-2 text-sm text-muted-foreground">{@render footer()}</div>{/if}
{/snippet}

<article
	{...rest} data-slot="material-card"
	class={cn(
		"group/material relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-card p-3 ring-1 ring-foreground/10 transition-[box-shadow] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring",
		href && "hover:ring-primary/50",
		className,
	)}
>
	{@render surface("absolute inset-0 -z-10")}
	{@render chip()}
	<Glass variant="smoke" class={cn("flex flex-col gap-2 rounded-control p-6", animated && "mb-12")}>{@render words()}</Glass>
</article>
