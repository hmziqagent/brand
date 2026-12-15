<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { formatDate } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
		import { brandkit_kit_changelog_latest } from "$paraglide/messages/brandkit_kit_changelog_latest.js";
	import { brandkit_kit_changelog_empty } from "$paraglide/messages/brandkit_kit_changelog_empty.js";
	import { brandkit_kit_changelog_in } from "$paraglide/messages/brandkit_kit_changelog_in.js";
	import type { Snippet } from "svelte";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { ALL_KINDS, dateTime, narrowReleases, type ChangeSpots } from "@hmziqrs/brand-core/changelog";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import ProductHero from "$brand/blocks/sections/product-hero.svelte";
	import MaterialWash from "$brand/components/material-wash.svelte";
	import DragWindow from "$brand/components/drag-window.svelte";
	import Container from "$brand/blocks/site/container.svelte";
	import BigNumbers from "$brand/blocks/site/big-numbers.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import ReleaseHead from "./release-head.svelte";
	import ReleaseNotes from "./release-notes.svelte";
	import ReleaseFilters from "./release-filters.svelte";
	import type { SpotState } from "./types.js";
	import type { ReleaseDeskProps } from "@hmziqrs/brand-core/props";

	let {
		releases,
		title,
		accent,
		lede,
		preset = "copper-sweep",
		windowTitle,
		window: win,
		numbers,
		filters = false,
		open = 4,
		spots,
		links,
		search,
		latest: latestLine = true,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleaseDeskProps & { window: Snippet<[spot: SpotState]>; class?: string } = $props();

		const locale = brandLocale();
	const latestText = $derived(labels?.latest ?? brandkit_kit_changelog_latest());
	const emptyText = $derived(labels?.empty ?? brandkit_kit_changelog_empty());
	const inWords = (value: string) => (labels?.in ? labels.in(value) : brandkit_kit_changelog_in({ kind: value }));

	let kind = $state(ALL_KINDS);
	let query = $state("");
	let spot = $state<string | null>(null);
	let opened = $state<Record<string, boolean>>({});
	const box: SpotState = {
		get current() {
			return spot;
		},
		set current(v) {
			spot = v;
		},
	};

	const latest = $derived(releases[0]);
	const list = $derived(filters ? narrowReleases(releases, kind, query) : releases);
	const searching = $derived(query.trim().length > 0);
	const linked = $derived<ChangeSpots>(latest && spots?.[latest.v] ? { [latest.v]: spots[latest.v] } : {});
	const full = (v: string) => releases.find((r) => r.v === v);
	const folds = $derived(searching ? [] : list.slice(open));
	const allOpen = $derived(folds.length > 0 && folds.every((r) => opened[r.v]));
</script>

<div {...rest} data-slot="release-desk" class={cn("pb-24 md:pb-32", className)}>
	<ProductHero {title} {accent} {lede}>
		{#snippet note()}{#if latestLine && latest}<p data-slot="release-latest" class={type.small}>{latestText} <span class="font-medium text-foreground">v{latest.v}</span> · <bdi><time datetime={dateTime(latest.date)}>{formatDate(latest.date, locale)}</time></bdi></p>{/if}{/snippet}
		{#snippet stage()}<MaterialWash {preset} />{/snippet}
		{#snippet visual()}
			<DragWindow title={windowTitle} bounds="[data-slot=product-hero]" class="lg:ms-auto lg:max-w-[40rem]">
				{@render win(box)}
			</DragWindow>
		{/snippet}
	</ProductHero>

	<Container size="wide" class="mt-16 md:mt-24">
		{#if numbers}<BigNumbers items={numbers} class="mb-16 md:mb-24" />{/if}
		{#if filters}
			<ReleaseFilters {releases} bind:kind bind:query {search} folds={folds.length} open={allOpen} onOpen={(v) => folds.forEach((r) => (opened[r.v] = v))} />
		{/if}

		<ol class={cn(filters ? "mt-8" : "mt-0")}>
			{#each list as r, i (r.v)}
				{@const top = r.v === latest?.v}
				{@const folded = !searching && i >= open}
				<li
					data-release={r.v}
					data-folded={folded || undefined}
					data-shut={folded && !opened[r.v] ? "true" : undefined}
					class="group/release grid gap-x-12 gap-y-4 border-t border-border pt-8 pb-12 data-[shut]:pt-6 data-[shut]:pb-8 md:grid-cols-[13rem_minmax(0,1fr)] md:pb-16 md:data-[shut]:pb-8 lg:grid-cols-[15rem_minmax(0,1fr)]"
				>
					<div class="md:sticky md:top-[calc(var(--nav-h,0px)+2rem)] md:self-start">
						<ReleaseHead release={r} level={top ? 2 : 3} longDate class="md:flex-col md:items-start md:gap-2" />
					</div>
					<div class="min-w-0">
						{#if r.title}<p class="text-xl font-medium text-balance text-foreground">{r.title}</p>{/if}
						<ReleaseNotes release={r} variant={folded ? "summary" : "grouped"} full={full(r.v)} spots={linked} bind:spot bind:open={() => opened[r.v] ?? false, (value) => (opened[r.v] = value)} class={r.title ? undefined : "mt-0"} />
					</div>
				</li>
			{/each}
		</ol>
		<p data-release-empty data-in-words={inWords("{kind}")} hidden={list.length > 0} class="border-t border-border pt-8 text-lg text-foreground">{emptyText} “<span data-q>{query}</span>”<span data-in>{kind !== ALL_KINDS ? ` ${inWords(kind)}` : ""}</span>.</p>

		{#if links?.length}
			<div class="flex flex-wrap gap-3 border-t border-border pt-12">
				{#each links as l, i (i)}
					<ButtonLink href={l.href} size="lg" variant={i ? "outline" : "default"} target={l.external ? "_blank" : undefined} rel={l.external ? "noopener" : undefined}>{l.label}{#if l.external}<ArrowUpRight class="lucide" />{/if}</ButtonLink>
				{/each}
			</div>
		{/if}
	</Container>
</div>