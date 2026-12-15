<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import type { CtaPanelProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		line,
		actions,
		class: className,
		...rest
	}: CtaPanelProps &
		Omit<HTMLAttributes<HTMLDivElement>, keyof CtaPanelProps | "class"> & {
			class?: string;
			actions?: Snippet;
		} = $props();
</script>

<div {...rest} data-slot="cta-panel" class={cn("flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-card p-6 ring-1 ring-foreground/10 sm:p-12", className)}>
	<div class="max-w-[34rem]">
		<h2 class={type.section}>{title}</h2>
		{#if line}<p class={cn("mt-3", type.lede)}>{line}</p>{/if}
	</div>
	{#if actions}<div class="flex flex-wrap gap-3">{@render actions()}</div>{/if}
</div>
