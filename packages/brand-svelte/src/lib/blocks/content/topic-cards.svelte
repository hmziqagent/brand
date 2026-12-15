<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import { brandkit_common_all } from "$paraglide/messages/brandkit_common_all.js";
	import { brandkit_kit_topics_showing } from "$paraglide/messages/brandkit_kit_topics_showing.js";
	import { brandkit_kit_topics_posts } from "$paraglide/messages/brandkit_kit_topics_posts.js";
	import { brandkit_kit_topics_minutes } from "$paraglide/messages/brandkit_kit_topics_minutes.js";
	import { brandkit_kit_topics_latest_title } from "$paraglide/messages/brandkit_kit_topics_latest_title.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import Tag from "$brand/components/tag.svelte";
	import type { TopicShelf } from "./types.js";
	import type { TopicCardsProps } from "@hmziqrs/brand-core/props";

	const site = brandSite();

	let {
		items,
		value,
		onChange,
		tone,
		href,
		size = "md",
		all: allProp,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & TopicCardsProps & { onChange?: (topic: string) => void; class?: string } = $props();

	const all = $derived(allProp ?? labels?.all ?? brandkit_common_all());
	const showing = $derived(labels?.showing ?? ((count: number) => brandkit_kit_topics_showing({ count })));
	const posts = $derived(labels?.posts ?? ((count: number) => brandkit_kit_topics_posts({ count })));
	const minutes = $derived(labels?.minutes ?? ((total: number) => brandkit_kit_topics_minutes({ minutes: total })));
	const latest = $derived(labels?.latest ?? ((title: string) => brandkit_kit_topics_latest_title({ title })));
	const card = $derived(
		cn(
			"group flex flex-col rounded-card text-start ring-1 ring-foreground/10 transition-shadow outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:ring-primary/70 motion-reduce:transition-none",
			size === "sm" ? "gap-4 p-6" : "min-h-52 gap-6 p-6",
		),
	);
</script>

{#snippet body(s: TopicShelf)}
	<span class="flex items-center justify-between gap-3">
		<Tag tone={s.tone ?? tone?.(s.topic) ?? site.topicTone(s.topic)}>{site.topicLabel(s.topic)}</Tag>
		{#if !href}<span data-showing hidden={value !== s.topic} class={type.label}>{showing(s.count)}</span>{/if}
	</span>
	<span class="mt-auto flex items-baseline gap-3">
		<span class={cn("font-medium text-foreground tabular-nums", size === "sm" ? "text-section" : "text-figure")}>{s.count}</span>
		<span class="text-sm text-muted-foreground">{posts(s.count)}{s.minutes === undefined ? "" : ` · ${minutes(s.minutes)}`}</span>
	</span>
	{#if s.latest}<span class="line-clamp-2 min-h-[2.6em] text-sm text-foreground/85">{latest(s.latest)}</span>{/if}
{/snippet}

<div {...rest} data-slot="topic-cards" data-mode={href ? "link" : "filter"} data-all={href ? undefined : all} data-value={href ? undefined : value} class={cn("grid gap-4", size === "sm" ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-3", className)}>
	{#each items as s, i (i)}
		{#if href}
			<a href={href(s.topic)} data-topic={s.topic} class={cn(card, "no-underline")}>
				{@render body(s)}
			</a>
		{:else}
			<button type="button" data-topic={s.topic} aria-pressed={value === s.topic} onclick={() => onChange?.(value === s.topic ? all : s.topic)} class={card}>
				{@render body(s)}
			</button>
		{/if}
	{/each}
</div>
