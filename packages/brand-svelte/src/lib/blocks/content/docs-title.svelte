<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { DocsTitleProps } from "@hmziqrs/brand-core/props";
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import { cn } from "$brand/brand-utils.js";
	import Rings from "$brand/components/rings.svelte";

	let {
		title,
		lede,
		trail = [],
		seed,
		thin = false,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsTitleProps & { class?: string } = $props();
</script>

<div {...rest} data-slot="docs-title" class={cn("relative overflow-x-clip", className)}>
	{#if seed}
		<Rings seed={seed} {thin} aria-hidden="true" role={undefined} class="pointer-events-none absolute -top-10 -end-4 w-60 max-w-[40%] opacity-90" />
	{/if}
	<div class="relative min-w-0">
		<h1 class="text-headline font-medium text-balance [overflow-wrap:anywhere]">{title}</h1>
		{#if lede}<p class={cn("mt-4 max-w-[34rem] text-muted-foreground", type.lede)}>{lede}</p>{/if}
		{#if trail.length > 0}
			<p class="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
				{#each trail as step, i (i)}
					{#if i > 0}<ChevronRight class="lucide size-4" />{/if}
					{step}
				{/each}
			</p>
		{/if}
	</div>
</div>
