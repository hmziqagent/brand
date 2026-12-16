<script lang="ts">
	import { brandSite } from "$brand/site.js";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { cn } from "$brand/brand-utils.js";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import Section from "$brand/blocks/site/section.svelte";
	import SummaryBox from "$brand/blocks/site/summary-box.svelte";
	import BackLink from "$brand/blocks/site/back-link.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import NewsletterBand from "$brand/blocks/sections/newsletter-band.svelte";
	import CodeBlock from "$brand/components/code-block.svelte";
	import Marker from "$brand/components/marker.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import { brandkit_kit_post_related } from "$paraglide/messages/brandkit_kit_post_related.js";
	import { brandkit_kit_post_tldr } from "$paraglide/messages/brandkit_kit_post_tldr.js";
	import Byline from "./byline.svelte";
	import DocsPager from "./docs-pager.svelte";
	import PostContents from "./post-contents.svelte";
	import PostHeader from "./post-header.svelte";
	import PostList from "./post-list.svelte";
	import PullQuote from "./pull-quote.svelte";
	import ShareBar from "./share-bar.svelte";
	import CtaPanel from "./cta-panel.svelte";
	import type { PostArticleProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";

	const site = brandSite();

	let {
		post,
		url,
		toc: tocProp,
		contents = "inline",
		author: authorProp,
		tagHref,
		topicHref,
		header = {},
		share = true,
		cta,
		back,
		related = [],
		relatedContent,
		relatedTitle: relatedProp,
		labels,
		newsletter = Boolean(site.newsletter),
		tone,
		intro,
		tldr,
		sections = [],
		quote,
		prev,
		next,
		pagerLabels,
		class: className,
		children,
		rail,
		aside,
		before,
		after,
		beforeNewsletter,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PostArticleProps & {
		class?: string;
		children?: Snippet;
		rail?: Snippet;
		aside?: Snippet;
		before?: Snippet;
		after?: Snippet;
		beforeNewsletter?: Snippet;
		relatedContent?: Snippet;
	} = $props();

	const relatedTitle = $derived(relatedProp ?? labels?.related ?? brandkit_kit_post_related());
	const tldrLabel = $derived(labels?.tldr ?? brandkit_kit_post_tldr());
	const band = $derived(typeof newsletter === "object" ? newsletter : {});
	const author = $derived(authorProp === false ? undefined : (authorProp ?? site.author));
	const tagLink = $derived(tagHref ?? site.tagHref);
	const tags = $derived(post.tags?.map((t) => ({ label: site.tagLabel(t), href: tagLink?.(t) })));
	const items = $derived(tocProp ?? sections.map((s) => ({ id: s.id, label: s.title })));
	const picture = $derived(Boolean(post.cover || post.art));
	const legacy = $derived(!children && (Boolean(intro) || Boolean(tldr) || sections.length > 0));
	const para = "text-base text-foreground";
	const shareProps = $derived(typeof share === "object" ? share : {});
</script>

<article {...rest} data-slot="post-article" class={cn(!newsletter && "pb-32", className)}>
	<div data-post-stage>
		<PostHeader
			width={header.width ?? "wide"}
			align={header.align ?? "rail"}
			coverMode={header.coverMode ?? "frame"}
			title={post.title}
			lede={post.summary}
			date={post.date}
			updated={post.updated}
			readingTime={post.readingTime}
			minutes={post.minutes}
			topic={post.topic}
			{topicHref}
			tone={post.tone ?? (post.topic ? tone?.(post.topic) : undefined)}
			author={author ?? false}
			{tags}
			cover={post.cover}
			art={post.art}
			class="pt-12 md:pt-16"
		/>

		<Section width="wide" class={cn(picture ? "mt-12 lg:mt-16" : "mt-16 lg:mt-16")} rule={!picture}>
			<div class={aside ? recipes.railAside : recipes.rail}>
				{#if items.length > 0 || rail}
					<aside data-post-rail class="hidden flex-col gap-12 lg:sticky lg:top-[calc(var(--nav-h,0px)+var(--post-pin,0px)+2rem)] lg:flex lg:self-start">
						{#if items.length > 0}<PostContents {items} variant="rail" class="lg:static" />{/if}
						{@render rail?.()}
					</aside>
				{/if}
				<div class="min-w-0 lg:col-start-2">
					{#if items.length > 1 && contents === "inline"}<PostContents {items} class="mb-12 lg:hidden" />{/if}
					{#if items.length > 1 && contents === "float"}<PostContents {items} variant="float" side="left" progress="[data-slot='post-article'] [data-slot='prose']" class="lg:hidden" />{/if}
					{@render before?.()}
					{#if children}
						<Prose size="post" copy class={recipes.measure}>{@render children?.()}</Prose>
					{/if}
					{#if legacy}
						<div class={recipes.measure}>
							{#if intro}<p class={para}>{intro}</p>{/if}
							{#if tldr}
								<SummaryBox label={tldrLabel} class="mt-8 text-base text-foreground">{tldr}</SummaryBox>
							{/if}
							{#each sections as s (s.id)}
								<h2 id={s.id} class="mt-16 scroll-mt-[calc(var(--nav-h,0px)+var(--post-pin,0px)+1.5rem)] text-section font-medium text-balance text-foreground">{s.title}</h2>
								{#each s.blocks as b, i (i)}
									{#if b.kind === "p"}
										<p class={cn(para, "mt-6")}>{b.text}</p>
									{:else if b.kind === "list"}
										<ul class={cn(para, "mt-6 flex flex-col gap-2")}>
											{#each b.items as li, lj (lj)}<li class="flex gap-3"><Marker class="mt-[0.6em] text-brand-ink" />{li}</li>{/each}
										</ul>
									{:else if b.kind === "code"}
										<CodeBlock code={b.text} lang={b.lang ?? "bash"} class="mt-6" />
									{:else}
										<ul class="mt-6 flex flex-col border-t border-border">
											{#each b.items as l, i (i)}
												<li class="border-b border-border">
													<a href={l.href} target="_blank" rel="noopener noreferrer" class={cn("group flex items-start gap-4 py-4", recipes.focusRing)}>
														<span class="min-w-0 flex-1 text-base">
															<span class="font-medium text-foreground underline decoration-brand-ink/50 underline-offset-4 group-hover:decoration-brand-ink">{l.label}</span>
															<span class="text-muted-foreground">{`: ${l.text}`}</span>
														</span>
														<ArrowUpRight class="lucide mt-1 size-4 shrink-0 text-brand-ink" />
													</a>
												</li>
											{/each}
										</ul>
									{/if}
									{#if quote && s.id === quote.section && i === quote.after}<PullQuote variant="oxide" repeated class="my-12 lg:-mx-12">{quote.text}</PullQuote>{/if}
								{/each}
							{/each}
						</div>
					{/if}
					{@render after?.()}
					<div class={recipes.measure}>
						{#if share}<ShareBar {url} title={post.title} class="mt-16" {...shareProps} />{/if}
						{#if author}<Byline {author} class="mt-12 border-t border-border pt-8" />{/if}
						{#if back}<BackLink href={back.href} label={back.label} class={author ? "mt-8" : "mt-12"} />{/if}
						{#if cta}
							{@const panel = cta}
							<CtaPanel title={panel.title} line={panel.line} class="mt-16">
								{#snippet actions()}
									{#if panel.href && panel.label}<ButtonLink href={panel.href} size="lg">{panel.label}</ButtonLink>{/if}
								{/snippet}
							</CtaPanel>
						{/if}
						{#if prev || next}<DocsPager {prev} {next} labels={pagerLabels} class="mt-16" />{/if}
					</div>
				</div>
				{#if aside}
					<aside data-post-aside class="hidden flex-col gap-8 lg:sticky lg:top-[calc(var(--nav-h,0px)+var(--post-pin,0px)+2rem)] lg:flex lg:self-start">
						{@render aside()}
					</aside>
				{/if}
			</div>
		</Section>
	</div>

	{#if relatedContent}{@render relatedContent()}{:else if related.length > 0}
		<Section width="wide" title={relatedTitle} rule class="mt-24 md:mt-32">
			<PostList posts={related} variant="pictures" {tone} />
		</Section>
	{/if}

	{@render beforeNewsletter?.()}

	{#if newsletter}<NewsletterBand {...band} class="mt-24 md:mt-32" />{/if}
</article>
