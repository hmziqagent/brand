<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import { brandkit_common_all } from "$paraglide/messages/brandkit_common_all.js";
	import { brandkit_kit_topics_search } from "$paraglide/messages/brandkit_kit_topics_search.js";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import Container from "$brand/blocks/site/container.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import SearchBox from "$brand/blocks/site/search-box.svelte";
	import TopicChips from "$brand/blocks/site/topic-chips.svelte";
	import PostList from "./post-list.svelte";
	import type { BlogIndexProps } from "@hmziqrs/brand-core/props";

	const site = brandSite();

	let {
		posts,
		topics,
		tone,
		title,
		lede,
		search,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, keyof BlogIndexProps | "class" | "title"> & Omit<BlogIndexProps, "title" | "lede"> & { title?: Snippet | string; lede?: Snippet | string; class?: string } = $props();

	const all = $derived(labels?.all ?? brandkit_common_all());
	const searchLabel = $derived(search ?? labels?.search ?? brandkit_kit_topics_search());

	const toneOf = (topic: string) => tone?.(topic) ?? site.topicTone(topic);

	let picked = $state<string>();
	const topic = $derived(picked ?? all);
	let query = $state("");

	const list = $derived(
		posts.filter(
			(p) => (topic === all || p.topic === topic) && (!query.trim() || `${p.title} ${p.summary ?? ""} ${(p.tags ?? []).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())),
		),
	);
</script>

{#snippet headline()}{#if typeof title === "string"}{title}{:else if title}{@render title()}{/if}{/snippet}
{#snippet intro()}{#if typeof lede === "string"}{lede}{:else if lede}{@render lede()}{/if}{/snippet}

<section {...rest} data-slot="blog-index" data-all={all} class={cn("pt-16 pb-32 md:pt-24", className)}>
	<Container size="wide">
		<PageIntro title={typeof title === "string" ? title : headline} lede={typeof lede === "string" ? lede : lede ? intro : undefined} />
	</Container>
	<Container size="wide" class="mt-12">
		<div class="mb-8 flex flex-wrap items-center gap-3">
			<SearchBox label={searchLabel} value={query} onChange={(v) => (query = v)} class="w-auto min-w-64" />
			<TopicChips items={[all, ...topics]} value={topic} onChange={(v) => (picked = v)} tone={(k) => (k === all ? undefined : toneOf(k))} />
		</div>
		<PostList posts={list} {tone} promote />
	</Container>
</section>
