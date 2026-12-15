<script lang="ts">
	import type { HTMLAnchorAttributes } from "svelte/elements";
	import type { FooterBrandProps } from "@hmziqrs/brand-core/props";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import Wordmark from "./wordmark.svelte";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		class: className,
		...rest
	}: FooterBrandProps & Omit<HTMLAnchorAttributes, keyof FooterBrandProps | "class"> & { class?: string } = $props();
</script>

<a {...rest} {href} data-slot="footer-brand" class={cn("inline-flex items-baseline gap-2 self-start rounded-control text-xl", focusRing, className)}>
	<Wordmark name={site} />
	{#if maker}<span class="text-base text-foreground/80">{maker}</span>{/if}
</a>
