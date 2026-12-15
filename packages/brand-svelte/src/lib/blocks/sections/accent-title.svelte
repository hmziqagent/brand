<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import type { AccentTitleProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		accent,
		as = "h1",
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & AccentTitleProps & { class?: string } = $props();

	const parts = $derived(splitAccent(title, accent));
</script>

<svelte:element this={as} {...rest} data-slot="accent-title" class={cn("text-balance", className)}>{parts.lead}{#if parts.hit}<span class="text-brand-ink">{parts.hit}</span>{/if}{parts.tail}</svelte:element>
