<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Tag from "$brand/components/tag.svelte";
	import Segmented from "$brand/components/segmented.svelte";
	import DotField from "$brand/components/dot-field.svelte";
	import Container from "./container.svelte";
	import HeroShell from "./hero-shell.svelte";
	import PricingCard from "./pricing-card.svelte";
	import PricingCompare from "./pricing-compare.svelte";
	import FaqSection from "./faq-section.svelte";
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import type { PricingPageProps } from "@hmziqrs/brand-core/props";
	import type { PricingTier } from "@hmziqrs/brand-core/data";
	import type { Snippet } from "svelte";
	import { brandkit_pricing_page_examples } from "$paraglide/messages/brandkit_pricing_page_examples.js";

	let {
		hero,
		billing,
		example,
		tiers,
		compare,
		faq,
		href = "#",
		labels,
		mode = $bindable(0),
		id = "pricing",
		action,
		actions,
		after,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PricingPageProps & { class?: string; action?: Snippet<[PricingTier]>; actions?: Snippet; after?: Snippet } = $props();

	const parts = $derived(splitAccent(hero.title, hero.accent));
	const examplesLabel = $derived(labels?.examples ?? brandkit_pricing_page_examples());
	const tierCols = $derived(tiers.length === 1 ? "grid-cols-1" : tiers.length === 2 ? "sm:grid-cols-2" : tiers.length === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4");
</script>

{#snippet stageBlock()}
	<DotField />
{/snippet}
{#snippet headingBlock()}
	<h1 class="text-title font-semibold text-balance text-foreground">{parts.lead}{#if parts.hit}<span class="text-brand-display">{parts.hit}</span>{/if}{parts.tail}</h1>
{/snippet}
{#snippet ledeBlock()}
	<p class="mt-2 max-w-[42rem] text-lg text-pretty text-foreground">{hero.lede}</p>
{/snippet}
{#snippet actionsBlock()}
	<Segmented
		label={billing.label}
		class="mt-4 bg-background"
		value={String(mode)}
		onvaluechange={(v) => (mode = Number(v))}
		options={billing.options.map((label, i) => ({ value: String(i), label }))}
	/>
	{@render actions?.()}
{/snippet}
{#snippet noteBlock()}
	{#if example}<p class="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-foreground/80"><Tag tone="yellow">{examplesLabel}</Tag>{example}</p>{/if}
{/snippet}
{#snippet tiersBlock()}
	<div class={cn("grid w-full gap-4", tierCols)}>
		{#each tiers as t, i (i)}
			<PricingCard tier={t} {mode} {href} {action} />
		{/each}
	</div>
{/snippet}

<div {...rest} data-slot="pricing-page" class={cn("pb-24 md:pb-32", className)}>
	<HeroShell
		align="center"
		scrim="centered"
		class="pt-16 pb-16 md:pt-24 md:pb-24"
		stage={stageBlock}
		heading={headingBlock}
		lede={hero.lede ? ledeBlock : undefined}
		actions={actionsBlock}
		note={noteBlock}
		below={tiersBlock}
	/>

	{#if compare}
		<Container size="wide" class="mt-8 md:mt-16">
			<PricingCompare {tiers} {compare} {mode} {href} {action} id={`${id}-only`} />
		</Container>
	{/if}

	{#if faq}
		<Container size="wide" class="mt-24 md:mt-32">
			<FaqSection {faq} />
		</Container>
	{/if}
	{@render after?.()}
</div>
