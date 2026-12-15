<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAnchorAttributes } from "svelte/elements";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import type { PagerLinkProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_common_previous } from "$paraglide/messages/brandkit_common_previous.js";
	import { brandkit_common_next } from "$paraglide/messages/brandkit_common_next.js";

	let {
		href,
		kind,
		label,
		labels,
		children,
		"data-slot": slot = "pager-link",
		class: className,
		...rest
	}: PagerLinkProps &
		Omit<HTMLAnchorAttributes, keyof PagerLinkProps | "class" | "data-slot"> & {
			class?: string;
			children?: Snippet;
			"data-slot"?: string;
		} = $props();

	const prev = $derived(kind === "prev");
	const text = $derived(label ?? (prev ? (labels?.previous ?? brandkit_common_previous()) : (labels?.next ?? brandkit_common_next())));
</script>

<a {href} data-slot={slot} data-kind={kind} class={cn("inline-flex w-fit items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none", recipes.focusRing, className)} {...rest}>
	<span class="inline-flex items-center gap-2">
		{#if prev}<ArrowLeft class="lucide size-3.75" aria-hidden="true" />{/if}
		{text}
		{#if !prev}<ArrowRight class="lucide size-3.75" aria-hidden="true" />{/if}
	</span>
	{@render children?.()}
</a>
