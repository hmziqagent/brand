<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import AccentTitle from "$brand/blocks/sections/accent-title.svelte";
	import type { Snippet } from "svelte";
	import type { PageIntroProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		accent,
		lede,
		note,
		size = "title",
		children,
		actions,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, keyof PageIntroProps | "class" | "title"> & Omit<PageIntroProps, "title" | "lede"> & {
		title?: Snippet | string;
		lede?: Snippet | string;
		children?: Snippet;
		actions?: Snippet;
		class?: string;
	} = $props();
</script>

<div {...rest} data-slot="page-intro" class={cn("flex max-w-[46rem] flex-col gap-6", className)}>
	{#if typeof title === "string"}
		<AccentTitle as="h1" {title} {accent} class={type[size]} />
	{:else}
		<h1 class={type[size]}>{@render title?.()}</h1>
	{/if}
	{#if typeof lede === "string"}
		{#if lede}<p data-slot="page-intro-lede" class={type.lede}>{lede}</p>{/if}
	{:else if lede}
		<p data-slot="page-intro-lede" class="max-w-[34rem] text-lede text-muted-foreground">{@render lede()}</p>
	{/if}
	{#if note}<p data-slot="page-intro-note" class={type.small}>{note}</p>{/if}
	{#if actions}<div class="flex flex-wrap gap-3 pt-2">{@render actions()}</div>{/if}
	{@render children?.()}
</div>
