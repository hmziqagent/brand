<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_post_read } from "$paraglide/messages/brandkit_kit_post_read.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import OutlineCard from "$brand/blocks/site/outline-card.svelte";
	import PagerLink from "$brand/components/pager-link.svelte";
	import CornerRings from "$brand/components/corner-rings.svelte";
	import PostMeta from "./post-meta.svelte";
	import type { PostCardProps } from "@hmziqrs/brand-core/props";

	const site = brandSite();

	let {
		post,
		featured = false,
		as = "h2",
		more: moreProp,
		labels,
		tone,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PostCardProps & { class?: string } = $props();

	const more = $derived(moreProp ?? labels?.read ?? brandkit_kit_post_read());
	const topicTone = $derived(post.topic !== undefined ? (post.tone ?? tone?.(post.topic) ?? site.topicTone(post.topic)) : undefined);
</script>

<article {...rest} data-slot="post-card" data-post data-topic={post.topic} data-search={`${post.title} ${post.summary ?? ""}`.toLowerCase()} class={cn("min-w-0", featured && "mb-6", className)}>
	<OutlineCard class={cn("group", featured && "p-6 sm:p-12")}>
		{#if featured}<CornerRings seed={post.title} color={topicTone ? `var(--${topicTone})` : undefined} quiet class="w-[38%] [&_circle]:[stroke-width:0.5]" />{/if}
		<PostMeta post={post} {tone} link={false} />
		<svelte:element this={as} class={`relative [overflow-wrap:anywhere] text-foreground decoration-brand-ink underline-offset-4 group-hover:underline ${featured ? `max-w-xl ${type.section}` : type.item}`}>{post.title}</svelte:element>
		{#if post.summary}
			<p class={cn("relative [overflow-wrap:anywhere]", featured ? "max-w-[34rem] text-body text-muted-foreground" : "text-sm text-muted-foreground")}>{post.summary}</p>
		{/if}
		{#if post.href}
			<PagerLink href={post.href} kind="next" label={more} class="mt-auto pt-2 text-brand-ink after:absolute after:inset-0" />
		{:else}
			<span class="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-medium text-brand-ink">{more}</span>
		{/if}
	</OutlineCard>
</article>
