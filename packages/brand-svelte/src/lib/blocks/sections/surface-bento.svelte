<script lang="ts" module>
	import type { Surface } from "@hmziqrs/brand-core/data";

	export type { Surface };
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import AppMock from "$brand/components/app-mock.svelte";
	import CornerRings from "$brand/components/corner-rings.svelte";
	import SurfaceTile from "$brand/components/surface-tile.svelte";
	import SectionHead from "./section-head.svelte";
	import type { SurfaceBentoProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		accent,
		lede,
		size = "lg",
		surfaces,
		card,
		cardActions,
		href = "#",
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & SurfaceBentoProps & {
		cardActions?: Snippet;
		class?: string;
	} = $props();

const plans = {
	plain: [
		[],
		["lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-3 lg:col-start-2 lg:row-span-2 lg:row-start-1"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-3 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-3 lg:col-start-2 lg:row-span-1 lg:row-start-2"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-3 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-1 lg:col-start-2 lg:row-span-1 lg:row-start-2", "lg:col-span-2 lg:col-start-3 lg:row-span-1 lg:row-start-2"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-3 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-1 lg:col-start-2 lg:row-span-1 lg:row-start-2", "lg:col-span-1 lg:col-start-3 lg:row-span-1 lg:row-start-2", "lg:col-span-1 lg:col-start-4 lg:row-span-1 lg:row-start-2"],
	],
	card: [
		[],
		["lg:col-span-3 lg:col-start-1 lg:row-span-2 lg:row-start-1"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-2 lg:col-start-2 lg:row-span-2 lg:row-start-1"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-2 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-2 lg:col-start-2 lg:row-span-1 lg:row-start-2"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-2 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-1 lg:col-start-2 lg:row-span-1 lg:row-start-2", "lg:col-span-1 lg:col-start-3 lg:row-span-1 lg:row-start-2"],
		["lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1", "lg:col-span-1 lg:col-start-2 lg:row-span-1 lg:row-start-1", "lg:col-span-1 lg:col-start-3 lg:row-span-1 lg:row-start-1", "lg:col-span-1 lg:col-start-2 lg:row-span-1 lg:row-start-2", "lg:col-span-1 lg:col-start-3 lg:row-span-1 lg:row-start-2"],
	],
};
const smPlace = (i: number, t: number) => {
	if (t === 1) return "sm:col-span-2";
	if (i === 0) return "sm:row-span-2";
	if (i <= 2) return t === 2 ? "sm:row-span-2" : "";
	return i === t - 1 && (t - 3) % 2 === 1 ? "sm:col-span-2" : "";
};
const surfacePlace = (i: number, n: number) => {
	const plan = (card ? plans.card : plans.plain)[Math.min(n, 5)];
	return cn(plan[i] ?? "lg:col-span-4 lg:col-start-1", smPlace(i, n + (card ? 1 : 0)));
};
const cardPlace = (n: number) =>
	cn(n === 0 ? "lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1" : "lg:col-span-1 lg:col-start-4 lg:row-span-2 lg:row-start-1", smPlace(n, n + 1));
const uid = $props.id();
const headId = `${uid}-title`;
const fit = { phone: "mx-auto max-w-[220px] rounded-card-inner bg-background", desktop: "mx-auto max-w-[440px] rounded-card-inner bg-background", web: "mx-auto max-w-[300px] rounded-card-inner bg-background", terminal: "mx-auto max-w-[300px] rounded-card-inner" };
</script>

{#snippet tile(s: Surface, i: number, n: number)}
	<SurfaceTile href={s.href ?? href} preset={s.preset} title={s.title} body={s.body} tag={s.tag} class={surfacePlace(i, n)}>
		{#snippet art()}<AppMock kind={s.mock.kind} title={s.mock.title} class={fit[s.mock.kind]} />{/snippet}
	</SurfaceTile>
{/snippet}

<SectionBlock {...rest} data-slot="surface-bento" aria-labelledby={headId} class={className}>
	{#snippet head()}<SectionHead id={headId} {title} {accent} {lede} {size} as="h2" />{/snippet}
	<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(19rem,auto))]">
		{#each surfaces as s, i (i)}{@render tile(s, i, surfaces.length)}{/each}
		{#if card}
			<article class={cn("band-brand relative isolate flex min-h-72 flex-col justify-between gap-8 overflow-hidden rounded-card p-6 sm:p-8", cardPlace(surfaces.length))}>
				<CornerRings seed={card.seed ?? card.title} color="var(--on-brand)" class="pointer-events-none -z-10 w-3/4 opacity-60 [&_circle]:[stroke-width:0.5]" />
				{#if card.status}<p class="flex items-center gap-2 text-sm font-medium"><span class="size-2 rounded-full bg-current motion-safe:animate-pulse"></span>{card.status}</p>{/if}
				<div class="flex flex-col gap-6">
					<p class="text-section font-medium">{card.title}</p>
					{#if card.body}<p class="text-lg">{card.body}</p>{/if}
					{#if cardActions}<div class="flex flex-wrap gap-3">{@render cardActions()}</div>{/if}
				</div>
			</article>
		{/if}
	</div>
</SectionBlock>
