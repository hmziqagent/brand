<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { PricingCompareProps } from "@hmziqrs/brand-core/props";
	import type { PricingTier } from "@hmziqrs/brand-core/data";
	import type { Snippet } from "svelte";
	import { brandkit_pricing_compare_included } from "$paraglide/messages/brandkit_pricing_compare_included.js";
	import { brandkit_pricing_compare_not_included } from "$paraglide/messages/brandkit_pricing_compare_not_included.js";
	import { brandkit_pricing_compare_only_differences } from "$paraglide/messages/brandkit_pricing_compare_only_differences.js";
	import { brandkit_pricing_compare_plan } from "$paraglide/messages/brandkit_pricing_compare_plan.js";
	import type { HTMLAttributes } from "svelte/elements";
	import Check from "@lucide/svelte/icons/check";
	import Minus from "@lucide/svelte/icons/minus";
	import { cn } from "$brand/brand-utils.js";
	import { Switch } from "$brand/ui/switch/index.js";
	import Segmented from "$brand/components/segmented.svelte";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import ButtonLink from "./button-link.svelte";
	import type { PricingCell } from "./pricing-types.js";

	const uid = $props.id();

	let {
		tiers,
		compare,
		mode = 0,
		href = "#",
		labels,
		id = `pricing-only-${uid}`,
		action,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PricingCompareProps & { class?: string; action?: Snippet<[PricingTier]> } = $props();

	const pick = $derived(Math.max(0, tiers.findIndex((t) => t.pick)));

	let only = $state(false);
	let chosen = $state<number | null>(null);
	let hover = $state(-1);

	const col = $derived(chosen ?? pick);
	const differs = (cells: PricingCell[]) => new Set(cells.map(String)).size > 1;
	const cols = $derived(`minmax(0,1.45fr) repeat(${tiers.length}, minmax(0,1fr))`);
	const over = (e: PointerEvent) => {
		const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-col]");
		hover = cell ? Number(cell.dataset.col) : -1;
	};
	const lit = (i: number) => (hover === -1 ? i === pick : i === hover);
	const onlyDifferencesLabel = $derived(labels?.onlyDifferences ?? brandkit_pricing_compare_only_differences());
	const planLabel = $derived(labels?.plan ?? brandkit_pricing_compare_plan());
	const includedLabel = $derived(labels?.included ?? brandkit_pricing_compare_included());
	const notIncludedLabel = $derived(labels?.notIncluded ?? brandkit_pricing_compare_not_included());
</script>

<section {...rest} data-slot="pricing-compare" class={className}>
	<SectionHead title={compare.title} accent={compare.accent} lede={compare.lede}>
		{#snippet aside()}
			<label for={id} class="inline-flex cursor-pointer items-center gap-3 text-sm text-foreground">
				<Switch {id} bind:checked={only} />
				{onlyDifferencesLabel}
			</label>
		{/snippet}
	</SectionHead>

	<div role="table" aria-label={compare.title} class="mt-12 text-sm md:mt-16" style:--cols={cols} onpointerover={over} onpointerleave={() => (hover = -1)}>
		<div role="rowgroup" class="sticky z-20 -mx-1 bg-background px-1 pt-3 pb-3 border-b border-border" style:top="var(--pricing-top, 0px)">
			<Segmented
				label={planLabel}
				class="mb-3 w-full md:hidden [&>button]:flex-1"
				value={String(col)}
				onvaluechange={(v) => (chosen = Number(v))}
				options={tiers.map((t, i) => ({ value: String(i), label: t.tab }))}
			/>
			<div role="row" class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-x-2 md:grid-cols-(--cols) md:gap-x-3">
				<div role="columnheader" class={cn("hidden items-end pb-1 md:flex", type.label)}>{compare.corner}</div>
				{#each tiers as t, i (i)}
					<div
						role="columnheader"
						data-show={i === col || undefined}
						class={cn("col-span-2 hidden min-w-0 items-center gap-x-3 rounded-card p-3 data-show:flex sm:p-4 md:col-span-1 md:flex md:flex-col md:items-stretch", t.pick ? "band-brand" : "ring-1 ring-foreground/10")}
					>
						<div class="min-w-0 flex-1 md:flex-none">
							<span class="block truncate text-sm font-medium">{t.name}</span>
							<span class="mt-2 flex min-w-0 items-baseline gap-2 md:block">
								<span class="text-xl leading-none font-medium tabular-nums">{#each t.amount as a, m (m)}<span data-at={String(m)} hidden={m !== mode}>{a}</span>{/each}</span>
								<span class="truncate text-xs text-muted-foreground md:mt-1 md:block">{#each t.short as s, m (m)}<span data-at={String(m)} hidden={m !== mode}>{s}</span>{/each}</span>
							</span>
						</div>
						{#if action}{@render action(t)}{:else}<ButtonLink href={t.href ?? href} size="sm" variant={t.pick ? "default" : "outline"} class="shrink-0 md:mt-3 md:w-full">{t.act}</ButtonLink>{/if}
					</div>
				{/each}
			</div>
		</div>

		{#each compare.groups as g, i (i)}
			{@const rows = g.rows.filter(([, ...cells]) => !only || differs(cells))}
			{#if rows.length}
				<div role="rowgroup" class="mt-12">
					<div role="row" class={cn("flex items-center gap-3 border-b border-foreground/70 pb-3", type.label, "text-foreground")}>
						<span role="rowheader" class="flex items-center gap-3"><span aria-hidden="true" class="size-2 bg-primary"></span>{g.name}</span>
					</div>
					{#each rows as [label, ...cells], ri (ri)}
						<div role="row" class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-x-2 border-b border-border md:grid-cols-(--cols) md:gap-x-3">
							<span role="rowheader" class="py-4 pe-2 text-foreground">{label}</span>
							{#each cells as c, i (i)}
								<span
									role="cell"
									data-col={i}
									data-show={i === col || undefined}
									data-lit={lit(i) || undefined}
									class="hidden min-w-0 items-center gap-2 px-3 py-4 transition-colors duration-150 data-lit:bg-primary/7 data-show:flex sm:px-4 md:flex motion-reduce:transition-none"
								>
									{#if c === true}
										<Check class="lucide size-4 shrink-0 text-brand-ink" /><span class="sr-only">{includedLabel}</span>
									{:else if c === false}
										<Minus class="lucide size-4 shrink-0 text-foreground/30" /><span class="sr-only">{notIncludedLabel}</span>
									{:else}
										<span class="text-foreground">{c}</span>
									{/if}
								</span>
							{/each}
						</div>
					{/each}
				</div>
			{/if}
		{/each}
		<p class="mt-6 text-sm text-muted-foreground">{compare.foot}</p>
	</div>
</section>
