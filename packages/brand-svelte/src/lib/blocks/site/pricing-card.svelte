<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { PricingCardProps } from "@hmziqrs/brand-core/props";
	import type { PricingTier } from "@hmziqrs/brand-core/data";
	import type { Snippet } from "svelte";
	import Tag from "$brand/components/tag.svelte";
	import LineArt from "$brand/components/line-art.svelte";
	import CornerRings from "$brand/components/corner-rings.svelte";
	import ButtonLink from "./button-link.svelte";
	import CheckList from "./check-list.svelte";

	let {
		tier,
		mode = 0,
		href = "#",
		action,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PricingCardProps & { class?: string; action?: Snippet<[PricingTier]> } = $props();
</script>

<article
	{...rest} data-slot="pricing-card"
	data-line-art-host
	class={cn("relative isolate flex min-w-0 flex-col overflow-hidden rounded-card", tier.pick ? "band-brand" : "bg-background ring-1 ring-foreground/10", className)}
>
	{#if tier.pick}<CornerRings seed={`pricing ${tier.name}`} color="var(--on-brand)" class="-z-10 w-1/2 opacity-60 [&_circle]:[stroke-width:0.5]" />{/if}
	<div class="relative h-36 border-b border-border">
		<div class="absolute inset-x-8 inset-y-4"><LineArt kind={tier.art} /></div>
		{#if tier.badge}<Tag marker class="absolute top-4 start-4 bg-(--on-brand) text-(--brand)">{tier.badge}</Tag>{/if}
	</div>
	<div class="flex flex-1 flex-col p-6">
		<h3 class="text-xl font-medium">{tier.name}</h3>
		<p class="mt-2 text-sm text-foreground/85 lg:min-h-[4.1em]">{tier.for}</p>
		<p class="mt-6 text-figure leading-none font-medium tabular-nums">{#each tier.amount as a, i (i)}<span data-at={String(i)} hidden={i !== mode}>{a}</span>{/each}</p>
		<p class="mt-3 text-sm lg:min-h-[2.7em]">{#each tier.unit as u, i (i)}<span data-at={String(i)} hidden={i !== mode}><span class="text-foreground">{u}</span> <span class="text-muted-foreground">· {tier.note[i]}</span></span>{/each}</p>
		{#if action}{@render action(tier)}{:else}<ButtonLink href={tier.href ?? href} size="lg" variant={tier.pick ? "default" : "outline"} class="mt-6 w-full">{tier.cta}</ButtonLink>{/if}
		<CheckList items={tier.items} class="mt-6 border-t border-border pt-6 [&>li]:text-sm [&>li]:text-foreground/85" />
	</div>
</article>