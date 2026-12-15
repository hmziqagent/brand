<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { ListRowProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		href,
		as,
		leading,
		title,
		meta,
		actions,
		class: className,
		"data-slot": slot = "list-row",
		...rest
	}: ListRowProps &
		Omit<HTMLAttributes<HTMLElement>, keyof ListRowProps | "title" | "children"> & {
			leading?: Snippet;
			title: Snippet;
			meta?: Snippet;
			actions?: Snippet;
			class?: string;
			"data-slot"?: string;
		} = $props();

	const tag = $derived(as ?? (href ? "a" : "div"));
</script>

<svelte:element
	this={tag}
	{href}
	data-slot={slot}
	class={cn("flex min-w-0 items-center gap-3", href && "outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/5", className)}
	{...rest}
>
	{#if leading}<span data-slot="list-row-leading" class="flex shrink-0 items-center empty:hidden">{@render leading()}</span>{/if}
	<span data-slot="list-row-body" class="flex min-w-0 flex-1 flex-col gap-1">
		<span data-slot="list-row-title" class="min-w-0 [overflow-wrap:anywhere]">{@render title()}</span>
		{#if meta}<span data-slot="list-row-meta" class="min-w-0 empty:hidden">{@render meta()}</span>{/if}
	</span>
	{#if actions}<span data-slot="list-row-actions" class="flex min-w-0 shrink items-center justify-end gap-2 empty:hidden">{@render actions()}</span>{/if}
</svelte:element>
