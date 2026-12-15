<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { ProductWindowProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import ShaderMaterial from "./shader-material.svelte";
	import Glass from "./glass.svelte";
	import WindowChrome from "./window-chrome.svelte";
	import { brandkit_kit_product_window_live } from "$paraglide/messages/brandkit_kit_product_window_live.js";

	let {
		preset = "chalk-dunes",
		panel = false,
		chrome = true,
		title = "",
		live = false,
		labels,
		children,
		class: className,
		...rest
	}: ProductWindowProps & { children: Snippet; class?: string } = $props();

	const liveLabel = $derived(labels?.live ?? brandkit_kit_product_window_live());
</script>

{#snippet liveActions()}
	{#if live}<span class={cn("flex items-center gap-2", type.small)}><span class="size-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none"></span>{liveLabel}</span>{/if}
{/snippet}

<div data-slot="product-window" class={cn("relative isolate", panel && "overflow-hidden rounded-card p-3 sm:p-8", className)} {...rest}>
	{#if panel}<ShaderMaterial {preset} rendering="image" animated={false} controls={false} sizes="(min-width: 1024px) 50vw, 100vw" class="absolute inset-0 -z-10 bg-transparent" />{/if}
	<Glass variant="frost" class="overflow-hidden rounded-overlay border border-background/25 shadow-overlay dark:border-foreground/25">
		{#if chrome}<WindowChrome {title} actions={liveActions} />{/if}
		<div class={cn(chrome && "px-4 py-6 sm:px-6 sm:py-8")}>{@render children()}</div>
	</Glass>
</div>
