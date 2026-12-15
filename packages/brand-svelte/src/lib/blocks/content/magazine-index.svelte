<script lang="ts">
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import { brandkit_common_all } from "$paraglide/messages/brandkit_common_all.js";
	import { brandkit_kit_post_read } from "$paraglide/messages/brandkit_kit_post_read.js";
	import { brandkit_kit_topics_latest } from "$paraglide/messages/brandkit_kit_topics_latest.js";
	import { brandkit_kit_topics_empty } from "$paraglide/messages/brandkit_kit_topics_empty.js";
	import { brandkit_kit_topics_further_back } from "$paraglide/messages/brandkit_kit_topics_further_back.js";
	import { brandkit_kit_topics_further_back_hint } from "$paraglide/messages/brandkit_kit_topics_further_back_hint.js";
	import { brandkit_kit_topics_shelf } from "$paraglide/messages/brandkit_kit_topics_shelf.js";
	import { brandkit_kit_topics_shelf_lede } from "$paraglide/messages/brandkit_kit_topics_shelf_lede.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";
	import Container from "$brand/blocks/site/container.svelte";
	import EmptyNote from "$brand/blocks/site/empty-note.svelte";
	import TopicChips from "$brand/blocks/site/topic-chips.svelte";
	import PictureCard from "$brand/components/picture-card.svelte";
	import PostList from "./post-list.svelte";
	import PostMeta from "./post-meta.svelte";
	import TopicCards from "./topic-cards.svelte";
	import type { PostItem, TopicShelf, TopicTone } from "./types.js";
	import type { MagazineIndexProps } from "@hmziqrs/brand-core/props";

	const site = brandSite();

	let {
		posts,
		lead,
		topics,
		tone,
		title,
		accent,
		lede,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & MagazineIndexProps & { posts: PostItem[]; tone?: TopicTone; class?: string } = $props();

	const uid = $props.id();
	const all = $derived(labels?.all ?? brandkit_common_all());
	const words = $derived({
		latest: labels?.latest ?? brandkit_kit_topics_latest(),
		empty: labels?.empty ?? ((name: string) => brandkit_kit_topics_empty({ topic: name })),
		read: labels?.read ?? brandkit_kit_post_read(),
		furtherBack: labels?.furtherBack ?? brandkit_kit_topics_further_back(),
		furtherBackHint: labels?.furtherBackHint ?? brandkit_kit_topics_further_back_hint(),
		shelf: labels?.shelf ?? brandkit_kit_topics_shelf(),
		shelfLede: labels?.shelfLede ?? brandkit_kit_topics_shelf_lede(),
	});
	let picked = $state<string>();
	const topic = $derived(picked ?? all);

	const start = $derived(posts.find((p) => p.title === lead));
	const groups = $derived(
		[all, ...topics].map((name) => {
			const list = name === all ? posts.filter((p) => p !== start) : posts.filter((p) => p.topic === name);
			return {
				topic: name,
				list,
				big: list.slice(0, 2),
				mid: list.slice(2, 5),
				tail: list.slice(5).map((p) => ({ ...p, updated: undefined, number: p.number ?? posts.length - posts.indexOf(p) })),
			};
		}),
	);
	const shelf: TopicShelf[] = $derived(
		topics.map((name) => {
			const mine = posts.filter((p) => p.topic === name);
			return { topic: name, count: mine.length, minutes: mine.reduce((sum, p) => sum + (p.minutes ?? 0), 0), latest: mine[0]?.title };
		}),
	);
	const parts = $derived(splitAccent(title, accent));

	const sectionTitle = `${type.section} text-foreground`;

	function pick(name: string) {
		picked = topic === name ? all : name;
		document.getElementById(`${uid}-latest`)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
	}
</script>

{#snippet card(p: PostItem, size: "md" | "lg")}
	<PictureCard title={p.title} dek={p.summary} art={p.art} href={p.href} as="h3" {size}>
		{#snippet head()}<PostMeta post={{ ...p, updated: undefined }} {tone} link={false} />{/snippet}
	</PictureCard>
{/snippet}

<div {...rest} data-slot="magazine-index" class={cn("pb-32", className)}>
	<Container size="wide" class="pt-12 md:pt-16">
		<h1 class={cn(type.display, "text-foreground")}>{parts.lead}{#if parts.hit}<span class="text-brand-display">{parts.hit}</span>{/if}{parts.tail}</h1>
		{#if lede}<p class={cn("mt-6 md:mt-8", type.lede)}>{lede}</p>{/if}
	</Container>

	{#if start}
		<Container size="wide" class="mt-16 md:mt-24">
			<PictureCard title={start.title} dek={start.summary} art={start.art} href={start.href} as="h2" size="xl" layout="split" more={words.read} loading="eager">
				{#snippet head()}<PostMeta post={start} {tone} link={false} />{/snippet}
			</PictureCard>
		</Container>
	{/if}

	<Container size="wide" class="mt-24 md:mt-32">
		<div id={`${uid}-latest`} class="flex scroll-mt-24 flex-wrap items-end justify-between gap-6 border-b border-border pb-6">
			<h2 class={sectionTitle}>{words.latest}</h2>
			<TopicChips items={[all, ...topics]} value={topic} onChange={(name) => (picked = name)} tone={(name) => (name === all ? undefined : (tone?.(name) ?? site.topicTone(name)))} />
		</div>
		{#each groups as g, gi (gi)}
			<div data-topic-group={g.topic} hidden={g.topic !== topic} class="contents">
				{#if g.list.length === 0}
					<EmptyNote>{words.empty(g.topic)}</EmptyNote>
				{/if}
				{#if g.big.length > 0}
					<div class="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2">
						{#each g.big as p, i (i)}{@render card(p, "lg")}{/each}
					</div>
				{/if}
				{#if g.mid.length > 0}
					<div class="mt-16 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
						{#each g.mid as p, i (i)}{@render card(p, "md")}{/each}
					</div>
				{/if}
				{#if g.tail.length > 0}
					<div class="mt-24">
						<div class="mb-6 flex items-baseline justify-between gap-4">
							<h2 class={sectionTitle}>{words.furtherBack}</h2>
							<span class={cn("hidden md:inline", type.small)}>{words.furtherBackHint}</span>
						</div>
						<PostList posts={g.tail} variant="rows" {tone} />
					</div>
				{/if}
			</div>
		{/each}
	</Container>

	<Container size="wide" class="mt-24 md:mt-32">
		<div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
			<h2 class={sectionTitle}>{words.shelf}</h2>
			<p class={cn("max-w-[36ch]", type.lede)}>{words.shelfLede}</p>
		</div>
		<TopicCards items={shelf} value={topic} onChange={pick} {tone} {all} class="mt-12" />
	</Container>
</div>
