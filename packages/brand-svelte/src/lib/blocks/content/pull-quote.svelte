<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { PullQuoteProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import Marker from "$brand/components/marker.svelte";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { brandkit_kit_pull_quote_source } from "$paraglide/messages/brandkit_kit_pull_quote_source.js";

	let {
		variant = "margin",
		repeated = false,
		sign,
		labels,
		class: className,
		children, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PullQuoteProps & { class?: string; children: import("svelte").Snippet } = $props();

	const source = $derived(labels?.source ?? brandkit_kit_pull_quote_source());
	const margins = {
		right: "xl:absolute xl:top-1.5 xl:-end-62 xl:mb-0 xl:w-50 xl:border-t xl:pt-4 xl:ps-0 xl:text-sm xl:before:static xl:before:mb-3 xl:before:block",
		left: "xl:absolute xl:top-1.5 xl:-start-62 xl:mb-0 xl:w-50 xl:border-t xl:pt-4 xl:ps-0 xl:text-sm xl:before:static xl:before:mb-3 xl:before:block",
	};
</script>

{#if variant === "margin" || variant === "left"}
	<span {...rest} data-slot="pull-quote"
		aria-hidden={repeated || undefined}
		class={cn(
			"relative mb-4 block ps-6 text-base font-medium",
			"before:absolute before:top-[0.45em] before:start-0 before:size-2.25 before:rounded-full before:border-[1.75px] before:border-primary",
			margins[variant === "margin" ? "right" : "left"],
			className,
		)}
	>
		{@render children()}
	</span>
{:else if variant === "ring"}
	<p data-slot="pull-quote" aria-hidden={repeated || undefined} class={cn("relative ps-6 text-base font-medium", className)} {...rest}>
		<Marker class="absolute top-[0.45em] start-0 size-2.25 text-brand-ink" />
		{@render children()}
	</p>
{:else if variant === "signed"}
	<figure data-slot="pull-quote" aria-hidden={repeated || undefined} class={cn("border-s-2 border-primary ps-6", className)} {...rest}>
		<blockquote class="text-base font-medium">
			{@render children()}
		</blockquote>
		{#if sign}<figcaption class={cn("mt-2", recipes.type.small)}>{sign}</figcaption>{/if}
	</figure>
{:else if variant === "oxide"}
	<figure data-slot="pull-quote" aria-hidden={repeated || undefined} class={cn("rounded-card bg-primary px-6 py-8 text-primary-foreground sm:px-8", className)} {...rest}>
		<blockquote class="text-section font-medium text-balance">{@render children()}</blockquote>
		<figcaption class={cn("mt-6 flex items-center gap-2", recipes.type.small, "font-medium text-primary-foreground/85")}><Marker class="size-2" />{sign ?? source}</figcaption>
	</figure>
{:else}
	<div data-slot="pull-quote" aria-hidden={repeated || undefined} class={cn("rounded-card border border-primary/45 px-6 py-6", className)} {...rest}>
		<p class="text-body font-medium">
			{@render children()}
		</p>
		{#if sign}<p class={cn("mt-2", recipes.type.small)}>{sign}</p>{/if}
	</div>
{/if}
