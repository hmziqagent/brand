<script lang="ts">
	import { formatDate } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
		import { brandkit_kit_changelog_latest } from "$paraglide/messages/brandkit_kit_changelog_latest.js";
	import { brandkit_kit_changelog_empty } from "$paraglide/messages/brandkit_kit_changelog_empty.js";
	import { brandkit_kit_changelog_in } from "$paraglide/messages/brandkit_kit_changelog_in.js";
	import type { Snippet } from "svelte";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { ALL_KINDS, dateTime, narrowReleases } from "@hmziqrs/brand-core/changelog";
	import { cn } from "$brand/brand-utils.js";
	import Section from "$brand/blocks/site/section.svelte";
	import { type } from "@hmziqrs/brand-core/recipes";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import BigNumbers from "$brand/blocks/site/big-numbers.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import PastReleases from "./past-releases.svelte";
	import ReleaseFilters from "./release-filters.svelte";
	import ReleasePicture from "./release-picture.svelte";
	import ReleaseTimeline from "./release-timeline.svelte";
	import type { SpotState } from "./types.js";
	import type { ReleaseTimelinePageProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		releases,
		title: heading,
		accent,
		lede: intro,
		numbers,
		filters = false,
		open = 4,
		spots,
		pictures = {},
		picture,
		links,
		search,
		bare = false,
		latest: showLatest = true,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleaseTimelinePageProps & { picture?: Snippet<[v: string, spot: SpotState]>; class?: string } = $props();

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
	const full = (v: string) => releases.find((r) => r.v === v);
	const folds = $derived(searching ? [] : list.slice(open));
	const allOpen = $derived(folds.length > 0 && folds.every((r) => opened[r.v]));
</script>

{#snippet top()}
	{#if heading !== undefined && !bare}
		<PageIntro title={heading} {accent} lede={intro}>
			{#if showLatest && latest}<p data-slot="release-latest" class={type.small}>{latestText} <span class="font-medium text-foreground">v{latest.v}</span> · <bdi><time datetime={dateTime(latest.date)}>{formatDate(latest.date, locale)}</time></bdi></p>{/if}
		</PageIntro>
	{/if}
	{#if numbers}<BigNumbers items={numbers} class={bare ? undefined : "mt-16 md:mt-24"} />{/if}
	{#if filters}
		<ReleaseFilters {releases} bind:kind bind:query {search} folds={folds.length} open={allOpen} onOpen={(v) => folds.forEach((r) => (opened[r.v] = v))} class={bare ? undefined : "mt-16"} />
	{/if}
{/snippet}

{#snippet timeline()}
	<ReleaseTimeline releases={list} rail latest={latest?.v}>
		{#snippet item(r, i)}
			{@const folded = !searching && i >= open}
			{@const pic = folded || !picture ? undefined : pictures[r.v]}
			<div class={cn(pic && "grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]")}>
				<div class="min-w-0">
					<PastReleases release={r} level={r.v === latest?.v ? 2 : 3} longDate fold={folded} bind:open={() => opened[r.v] ?? false, (value) => (opened[r.v] = value)} {spots} full={full(r.v)} bind:spot />
				</div>
				{#if pic && picture}
					<ReleasePicture tag={pic.tag} caption={pic.caption} drawing={pic.drawing} class="lg:sticky lg:top-[calc(var(--nav-h,0px)+2rem)]">
						{@render picture(r.v, box)}
					</ReleasePicture>
				{/if}
			</div>
		{/snippet}
	</ReleaseTimeline>
	<p data-release-empty data-in-words={inWords("{kind}")} hidden={list.length > 0} class="text-lg text-foreground">{emptyText} “<span data-q>{query}</span>”<span data-in>{kind !== ALL_KINDS ? ` ${inWords(kind)}` : ""}</span>.</p>

	{#if links?.length}
		<div class="mt-16 flex flex-wrap gap-3 ps-8 md:mt-24 md:ps-12">
			{#each links as l, i (i)}
				<ButtonLink href={l.href} size="lg" variant={i ? "outline" : "default"} target={l.external ? "_blank" : undefined} rel={l.external ? "noopener" : undefined}>{l.label}{#if l.external}<ArrowUpRight class="lucide" />{/if}</ButtonLink>
			{/each}
		</div>
	{/if}
{/snippet}

{#if bare}
	<div {...rest} data-slot="release-timeline-page" class={cn("flex flex-col gap-12", className)}>
		{@render top()}
		{@render timeline()}
	</div>
{:else}
	<Section {...rest} data-slot="release-timeline-page" class={cn("pt-16 pb-24 md:pt-24 md:pb-32", className)}>
		{@render top()}
		<div class={filters ? "mt-12" : "mt-16 md:mt-24"}>
			{@render timeline()}
		</div>
	</Section>
{/if}
