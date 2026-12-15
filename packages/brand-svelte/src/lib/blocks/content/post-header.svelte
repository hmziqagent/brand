<script lang="ts">
import { container } from "@hmziqrs/brand-core/recipes";
	import type { HTMLAttributes } from "svelte/elements";
	import type { PostHeaderProps } from "@hmziqrs/brand-core/props";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import Container from "$brand/blocks/site/container.svelte";
	import LineArt from "$brand/components/line-art.svelte";
	import Tag from "$brand/components/tag.svelte";
	import ThemedImage from "$brand/components/themed-image.svelte";
	import Byline from "./byline.svelte";
	import PostMeta from "./post-meta.svelte";
	import BackLink from "$brand/blocks/site/back-link.svelte";

	let {
		title,
		lede: ledeProp,
		summary,
		date,
		updated,
		readingTime,
		minutes,
		topic,
		tone,
		topicHref,
		author: authorProp,
		tags = [],
		cover,
		art,
		width: widthProp,
		layout,
		align = "rail",
		coverMode = "frame",
		back,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PostHeaderProps & { class?: string } = $props();

	const lede = $derived(ledeProp ?? summary);
	const width = $derived(widthProp ?? layout ?? "narrow");
	const wide = $derived(width === "wide");
	const rail = $derived(wide && align === "rail");
	const author = $derived(authorProp === false ? undefined : (authorProp ?? brandSite().author));
	const postTone = $derived(typeof tone === "function" ? (topic ? tone(topic) : undefined) : tone);
	const picture = $derived(Boolean(cover || art));
	const band = $derived(coverMode === "band" && picture);
	const meta = $derived({ title, date, updated, readingTime, minutes, topic, tone: postTone });

	let bandEl = $state<HTMLElement>();
	let reached = $state(false);
	$effect(() => {
		const el = bandEl;
		if (!el) return;
		const root = document.documentElement;
		let frame = 0;
		let prevReached: boolean | undefined;
		let pinned: boolean | undefined;
		const update = () => {
			frame = 0;
			const offset = parseFloat(getComputedStyle(el).top) || 0;
			const top = el.getBoundingClientRect().top;
			const nextReached = top <= offset + 1;
			const nextPinned = nextReached && top >= offset - 1;
			if (nextReached !== prevReached) {
				prevReached = nextReached;
				reached = nextReached;
			}
			if (nextPinned !== pinned) root.toggleAttribute("data-post-band-pinned", (pinned = nextPinned));
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			removeEventListener("scroll", schedule);
			removeEventListener("resize", schedule);
			root.removeAttribute("data-post-band-pinned");
		};
	});
</script>

<header {...rest} data-slot="post-header" data-width={width} data-align={wide ? align : undefined} data-cover-mode={picture ? coverMode : undefined} class={className}>
	<Container size={wide ? "wide" : "narrow"}>
		{#if back}<BackLink href={back.href} label={back.label} class="mb-8" />{/if}
		<div class={cn(rail && recipes.rail)}>
			<div class={cn("flex min-w-0 flex-col", rail && "lg:col-start-2")}>
				<h1 class={cn(recipes.type.headline, "text-foreground", wide && !rail && "max-w-[30ch]")}>{title}</h1>
				{#if lede}<p class={cn("mt-6", recipes.type.lede, wide && !rail && "max-w-[62ch]")}>{lede}</p>{/if}
				<PostMeta post={meta} {topicHref} class="mt-6" />
				{#if author || tags.length > 0}
					<div class="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
						{#if author}<Byline {author} socials={false} />{/if}
						{#if tags.length > 0}
							<p class="flex flex-wrap gap-2">
								{#each tags as t, i (i)}<Tag href={t.href}>#{t.label}</Tag>{/each}
							</p>
						{/if}
					</div>
				{/if}
			</div>
		</div>
		{#if picture && !band}
			<figure data-slot="post-cover" class={cn("relative mt-12 overflow-hidden rounded-card bg-background ring-1 ring-foreground/10 md:mt-16", !cover && "aspect-[16/10] sm:aspect-[2/1]", !cover && wide && "lg:aspect-[5/2]")}>
				{#if cover}
					<ThemedImage image={cover} loading="eager" fetchpriority="high" class="block h-auto max-h-[38rem] w-full object-cover" />
				{:else if art}
					<LineArt kind={art} fit />
				{/if}
			</figure>
		{/if}
	</Container>
</header>
{#if band}
	<div data-post-cover-sentinel aria-hidden="true" class="mt-12 md:mt-16"></div>
	<figure bind:this={bandEl} data-slot="post-cover" data-cover-mode="band" data-pinned={reached ? "" : undefined} data-line-art-host class="border-y border-border">
		<div class="absolute inset-0 overflow-clip">
			<div data-post-cover-media class="absolute inset-0">
				{#if cover}
					<ThemedImage image={cover} loading="eager" fetchpriority="high" class="block size-full object-cover" />
				{:else if art}
					<LineArt kind={art} fit />
				{/if}
			</div>
		</div>
		<div data-post-cover-strip aria-hidden="true" class="absolute inset-0 flex items-end bg-background/40 backdrop-blur-sm backdrop-saturate-150">
			<div class="h-(--cover-keep) w-full">
				<div class={cn("mx-auto flex h-full w-full items-center px-6", container.wide)}>
					<p data-post-cover-title class="truncate text-sm font-medium text-foreground">{title}</p>
				</div>
			</div>
		</div>
	</figure>
{/if}

<style>
	:global(:where(:has(> [data-slot="post-cover"][data-cover-mode="band"]))) {
		--cover-h: clamp(11rem, 60vw, 20rem);
		--cover-keep: 2.75rem;
		--cover-travel: calc(var(--cover-h) - var(--cover-keep));
		--post-pin: var(--cover-keep);
	}
	@media (min-width: 768px) {
		:global(:where(:has(> [data-slot="post-cover"][data-cover-mode="band"]))) {
			--cover-h: clamp(15rem, 56vh, 38rem);
		}
	}
	:global(html:has([data-slot="post-cover"][data-cover-mode="band"])) {
		scroll-padding-top: 2.75rem;
		timeline-scope: --post-cover;
	}

	[data-post-cover-sentinel] {
		height: var(--cover-travel);
		margin-bottom: calc(var(--cover-travel) * -1);
		pointer-events: none;
		view-timeline: --post-cover block;
		view-timeline-inset: var(--nav-h, 0px) 0px;
	}

	[data-slot="post-cover"][data-cover-mode="band"] {
		position: sticky;
		top: calc(var(--nav-h, 0px) - var(--cover-travel));
		z-index: 20;
		height: var(--cover-h);
		background-color: var(--background);
		overflow: clip;
		transition: background-color 200ms ease-out;
	}
	[data-post-cover-media] {
		transition: opacity 200ms ease-out;
	}
	[data-post-cover-strip] {
		transform: translateY(-100%);
		transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	[data-post-cover-title] {
		opacity: 0;
		transition: opacity 160ms ease-out;
	}
	[data-slot="post-cover"][data-cover-mode="band"][data-pinned] {
		background-color: transparent;
	}
	[data-slot="post-cover"][data-pinned] [data-post-cover-media] {
		opacity: 0;
	}
	[data-slot="post-cover"][data-pinned] [data-post-cover-strip] {
		transform: none;
	}
	[data-slot="post-cover"][data-pinned] [data-post-cover-title] {
		opacity: 1;
		transition-delay: 120ms;
	}

	:global(html:has([data-slot="post-cover"][data-cover-mode="band"]) [data-slot="nav-bar"][data-sticky]:not([data-variant="floating"])) {
		transition:
			background-color 200ms ease-out,
			backdrop-filter 200ms ease-out,
			-webkit-backdrop-filter 200ms ease-out;
	}
	:global(html[data-post-band-pinned] [data-slot="nav-bar"][data-sticky]:not([data-variant="floating"])) {
		background-color: transparent;
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}

	@media (prefers-reduced-motion: reduce) {
		[data-slot="post-cover"][data-cover-mode="band"],
		[data-post-cover-media],
		[data-post-cover-strip],
		[data-post-cover-title],
		:global(html:has([data-slot="post-cover"][data-cover-mode="band"]) [data-slot="nav-bar"][data-sticky]) {
			transition: none;
		}
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			[data-post-cover-media] {
				animation: post-cover-drift linear both;
				animation-timeline: --post-cover;
				animation-range: exit 0% exit 100%;
				will-change: transform;
			}
		}
	}

	@keyframes post-cover-drift {
		to {
			transform: translateY(calc(var(--cover-travel) / 2));
		}
	}
</style>
