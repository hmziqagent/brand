<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_post_empty } from "$paraglide/messages/brandkit_kit_post_empty.js";
	import { brandkit_kit_post_read } from "$paraglide/messages/brandkit_kit_post_read.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { on } from "svelte/events";
	import { formatDate, isoDate } from "@hmziqrs/brand-core/format";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";
	import { artFor } from "@hmziqrs/brand-core/motion/line-art";
	import EmptyNote from "$brand/blocks/site/empty-note.svelte";
	import LineArt from "$brand/components/line-art.svelte";
	import PictureCard from "$brand/components/picture-card.svelte";
	import NumberedHeading from "$brand/components/numbered-heading.svelte";
	import PostCard from "./post-card.svelte";
	import PostMeta from "./post-meta.svelte";
	import type { PostItem } from "./types.js";
	import type { PostListProps } from "@hmziqrs/brand-core/props";

	const site = brandSite();

	let {
		posts,
		variant = "cards",
		tone,
		empty: emptyProp,
		labels,
		lead = false,
		leadAs,
		columns = 3,
		as = "h3",
		promote = false,
		pictureClass,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PostListProps & { class?: string } = $props();

	const searchable = (post: PostItem) => `${post.title} ${post.summary ?? ""} ${(post.tags ?? []).join(" ")}`.toLowerCase();
	const datetime = (post: PostItem) => {
		const iso = isoDate(post.date);
		return /^\d{4}-\d{2}(-\d{2})?$/.test(iso) ? iso : undefined;
	};
	const art = (post: PostItem) => post.art ?? artFor(post.href ?? post.title);
	const first = $derived<PostItem | undefined>(posts[0]);
	const none = $derived(posts.length === 0);
	const others = $derived(lead ? posts.slice(1) : posts);
	const leadHeading = $derived(leadAs ?? as);
	const itemHeading = $derived(as === "h1" ? "h2" : as);
	const empty = $derived(emptyProp ?? labels?.empty ?? brandkit_kit_post_empty());
	const readLabel = $derived(labels?.read ?? brandkit_kit_post_read());
	const grid = $derived(columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3");

	let box = $state<HTMLElement>();
	let active = $state<string>();
	let px = $state(0);
	let py = $state(0);
	let still = $state(false);
	let fine = $state(false);

	$effect(() => {
		still = reducedMotion();
		fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
	});

	function move(e: PointerEvent) {
		if (!box || e.pointerType === "touch") return;
		const r = box.getBoundingClientRect();
		px = Math.min(e.clientX - r.left + 28, r.width - 300);
		py = e.clientY - r.top - 196;
	}

	const current = $derived(posts.find((p) => p.title === active));
</script>

{#if variant === "pictures"}
	<div {...rest} data-slot="post-list" data-variant={variant} class={cn("flex flex-col gap-16", className)}>
		{#if lead && first}
			<div data-post data-topic={first.topic} data-search={searchable(first)} class="flex min-w-0">
				<PictureCard title={first.title} summary={first.summary} image={first.cover} art={art(first)} href={first.href} as={leadHeading} size="xl" layout="split" picture="end" more={readLabel} loading="eager" fetchpriority="high" {pictureClass} class="w-full">
					{#snippet head()}<PostMeta post={first} {tone} link={false} />{/snippet}
				</PictureCard>
			</div>
		{/if}
		{#if others.length > 0}
			<div class={cn("grid gap-x-6 gap-y-12", grid)}>
				{#each others as post, i (i)}
					<div data-post data-topic={post.topic} data-search={searchable(post)} class="flex min-w-0">
						<PictureCard title={post.title} summary={post.summary} image={post.cover} art={art(post)} href={post.href} as={itemHeading} {pictureClass} class="w-full">
							{#snippet head()}<PostMeta {post} {tone} link={false} />{/snippet}
						</PictureCard>
					</div>
				{/each}
			</div>
		{/if}
		<div data-empty hidden={!none}>
			<EmptyNote>{empty}</EmptyNote>
		</div>
	</div>
{:else if variant === "cards" && promote}
	<div {...rest} data-slot="post-list" data-variant={variant} data-promote class={cn("flex flex-col", className)}>
		{#each posts as post, i (i)}
			<div data-lead={i} data-topic={post.topic} data-search={searchable(post)} hidden={i !== 0} class="contents">
				<PostCard {post} featured {tone} />
			</div>
		{/each}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each posts as post, i (i)}
				<div data-rest={i} hidden={i === 0} class="contents">
					<PostCard {post} {tone} />
				</div>
			{/each}
		</div>
		<div data-empty hidden={!none}>
			<EmptyNote>{empty}</EmptyNote>
		</div>
	</div>
{:else if variant === "cards"}
	<div {...rest} data-slot="post-list" data-variant={variant} class={cn("flex flex-col", className)}>
		{#if first}<PostCard post={first} featured {tone} />{/if}
		{#if posts.length > 1}
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each posts.slice(1) as post, i (i)}
					<PostCard {post} {tone} />
				{/each}
			</div>
		{/if}
		<div data-empty hidden={!none}>
			<EmptyNote>{empty}</EmptyNote>
		</div>
	</div>
{:else if variant === "rows"}
	<div bind:this={box} {...rest} data-slot="post-list" data-variant={variant} data-line-art-host class={cn("relative", className)} {@attach (node) => { const offMove = on(node, "pointermove", move); const offLeave = on(node, "pointerleave", () => (active = undefined)); return () => { offMove(); offLeave(); }; }}>
		{#if !none}
			<ul class="border-t border-border">
				{#each posts as post, i (i)}
					<li data-post data-topic={post.topic} data-search={searchable(post)}>
						<a
							href={post.href}
							data-row={i}
							onpointerenter={() => (active = post.title)}
							onfocus={() => (active = post.title)}
							onblur={() => (active = undefined)}
							class="group grid grid-cols-[2.75rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 border-b border-border py-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:grid-cols-[3.5rem_minmax(0,1fr)_auto] md:gap-x-8"
						>
							<NumberedHeading number={post.number ?? i + 1} class={cn("text-sm", type.number)} />
							<span class="text-xl font-medium text-balance text-foreground decoration-brand-ink decoration-1 underline-offset-4 group-hover:underline">{post.title}</span>
							<PostMeta {post} {tone} link={false} class="col-start-2 md:col-start-3 md:justify-end md:self-center" />
						</a>
					</li>
				{/each}
			</ul>
			<div
				aria-hidden="true"
				hidden={!fine || !current?.art}
				class="pointer-events-none absolute top-0 start-0 z-10 hidden aspect-[16/10] w-72 overflow-hidden rounded-overlay bg-background shadow-overlay ring-1 ring-foreground/15 md:block"
				style:transform={`translate3d(${px}px, ${py}px, 0)`}
				style:transition={still ? "none" : "transform 240ms cubic-bezier(0.2, 0.7, 0.1, 1)"}
			>
				{#each posts as post, i (i)}
					{#if post.art}<span hidden={post.title !== active}><LineArt kind={post.art} held /></span>{/if}
				{/each}
			</div>
		{/if}
		<div data-empty hidden={!none}>
			<EmptyNote>{empty}</EmptyNote>
		</div>
	</div>
{:else}
	<div {...rest} data-slot="post-list" data-variant={variant} class={cn("flex flex-col", className)}>
		{#if !none}
			<ul class={cn("flex flex-col border-t", variant === "archive" && "text-sm")}>
				{#each posts as post, i (i)}
					{#if variant === "list"}
						<li data-post data-topic={post.topic} data-search={searchable(post)} class="border-b">
							<a href={post.href} class="group grid gap-2 py-6 no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
								<PostMeta {post} {tone} link={false} />
								<span class="flex min-w-0 flex-col gap-2">
									<span class="text-base font-medium decoration-brand-ink underline-offset-4 group-hover:underline">{post.title}</span>
									{#if post.summary}<span class="text-sm text-muted-foreground">{post.summary}</span>{/if}
								</span>
							</a>
						</li>
					{:else}
						<li data-post data-topic={post.topic} data-search={searchable(post)}>
							<a href={post.href} class="group flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b py-3 no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
								<bdi class="min-w-24 text-sm text-muted-foreground tabular-nums"><time datetime={datetime(post)}>{formatDate(post.date, { locale: brandLocale() })}</time></bdi>
								<span class="font-medium decoration-brand-ink underline-offset-4 group-hover:underline">{post.title}</span>
								{#if post.topic}<span class="ms-auto text-sm text-muted-foreground">{site.topicLabel(post.topic)}</span>{/if}
							</a>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		<div data-empty hidden={!none}>
			<EmptyNote>{empty}</EmptyNote>
		</div>
	</div>
{/if}