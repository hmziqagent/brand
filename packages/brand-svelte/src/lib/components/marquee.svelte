<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { MarqueeProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_marquee_label } from "$paraglide/messages/brandkit_kit_marquee_label.js";
	import BrandIcon from "./brand-icon.svelte";

	let {
		items,
		label: labelProp,
		speed = 40,
		labels,
		class: className,
		style,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & MarqueeProps & { class?: string; style?: string } = $props();

	const label = $derived(labelProp ?? labels?.label ?? brandkit_kit_marquee_label());
	const pill = "inline-flex h-8 items-center gap-2 rounded-pill px-3 text-sm font-medium whitespace-nowrap ring-1 ring-foreground/15 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50";
</script>

{#snippet pillContent(item: (typeof items)[number])}
	{#if item.icon}<BrandIcon icon={item.icon} class="size-4" />{:else if item.letter}<span aria-hidden="true" class="font-mono text-sm font-semibold">{item.letter}</span>{/if}
	{item.label}
{/snippet}

<div {...rest} data-slot="marquee" role="region" aria-label={label} style={`--marquee-duration: ${speed}s; ${style ?? ""}`} class={cn("relative overflow-hidden motion-reduce:overflow-x-auto", className)}>
	<div class="marquee-track flex w-max">
		<ul class="flex gap-2 pe-2">
			{#each items as item, ii (ii)}
				<li>
					{#if item.href}<a href={item.href} class={cn(pill, "hover:bg-foreground/5")}>{@render pillContent(item)}</a>{:else}<span class={pill}>{@render pillContent(item)}</span>{/if}
				</li>
			{/each}
		</ul>
		<ul aria-hidden="true" class="flex gap-2 pe-2">
			{#each items as item, ii (ii)}
				<li>
					{#if item.href}<a href={item.href} tabindex={-1} class={cn(pill, "hover:bg-foreground/5")}>{@render pillContent(item)}</a>{:else}<span class={pill}>{@render pillContent(item)}</span>{/if}
				</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	.marquee-track {
		animation: brand-marquee var(--marquee-duration, 40s) linear infinite;
	}
	.marquee-track:hover,
	.marquee-track:focus-within {
		animation-play-state: paused;
	}
	@media (prefers-reduced-motion: reduce) {
		.marquee-track {
			animation: none;
		}
	}
	@keyframes brand-marquee {
		to {
			transform: translateX(-50%);
		}
	}
</style>