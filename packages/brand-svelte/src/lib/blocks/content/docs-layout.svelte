<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { mount, unmount } from "svelte";
	import Pencil from "@lucide/svelte/icons/pencil";
	import { formatDate, isoDate } from "@hmziqrs/brand-core/format";
	import { docsForLocale, docsHref, docsNeighboursV2, docsTrail } from "@hmziqrs/brand-core/docs-reference";
	import type { DocsLayoutProps, DocsSearchItem } from "@hmziqrs/brand-core/props";
	import type { TocItem } from "@hmziqrs/brand-core/vocabulary";
	import { measure } from "@hmziqrs/brand-core/recipes";
	import { brandkit_kit_docs_copy_heading_link } from "$paraglide/messages/brandkit_kit_docs_copy_heading_link.js";
	import { brandkit_kit_docs_edit } from "$paraglide/messages/brandkit_kit_docs_edit.js";
	import { brandkit_kit_docs_github } from "$paraglide/messages/brandkit_kit_docs_github.js";
	import { brandkit_kit_docs_reviewed } from "$paraglide/messages/brandkit_kit_docs_reviewed.js";
	import { brandkit_kit_docs_updated } from "$paraglide/messages/brandkit_kit_docs_updated.js";
	import { brandkit_kit_post_contents } from "$paraglide/messages/brandkit_kit_post_contents.js";
	import { brandLocale } from "$brand/i18n.js";
	import { cn } from "$brand/brand-utils.js";
	import * as Sidebar from "$brand/ui/sidebar/index.js";
	import CopyButton from "$brand/components/copy-button.svelte";
	import LocalizedHead from "$brand/components/localized-head.svelte";
	import SiteFooter from "$brand/components/site-footer.svelte";
	import Tag from "$brand/components/tag.svelte";
	import PostContents from "./post-contents.svelte";
	import DocsHeader from "./docs-header.svelte";
	import DocsPager from "./docs-pager.svelte";
	import DocsSidebar from "./docs-sidebar.svelte";
	import DocsTitle from "./docs-title.svelte";
	import SiteLayout from "../site/site-layout.svelte";
	import Prose from "../site/prose.svelte";

	let {
		site,
		page,
		locale,
		toc,
		trail,
		prev,
		next,
		homeHref,
		versions,
		searchIndexUrl,
		chrome = true,
		path,
		labels,
		header,
		related,
		afterBody,
		footer,
		after,
		head,
		search,
		product,
		"nav-end": navEnd,
		children,
		class: className,
		...rest
	}: Omit<DocsLayoutProps, "trail" | "prev" | "next"> & {
		trail?: DocsLayoutProps["trail"];
		prev?: DocsLayoutProps["prev"];
		next?: DocsLayoutProps["next"];
		header?: Snippet;
		related?: Snippet;
		afterBody?: Snippet;
		footer?: Snippet;
		after?: Snippet;
		head?: Snippet;
		search?: Snippet;
		product?: Snippet;
		"nav-end"?: Snippet;
		children?: Snippet;
		class?: string;
	} & Omit<HTMLAttributes<HTMLElement>, "class"> = $props();

	const resolvedLocale = $derived(locale ?? page.locale ?? brandLocale());
	const localized = $derived(docsForLocale(site, resolvedLocale));
	const hrefForSlug = (slug: string) => docsHref(localized, resolvedLocale, slug);
	const home = $derived(homeHref ?? site.homeHref ?? hrefForSlug(""));
	const versionsResolved = $derived(versions ?? site.versions);
	const trailResolved = $derived(trail ?? docsTrail(localized, page));
	const neighbours = $derived.by(() => {
		if (prev || next) return { prev, next };
		const found = docsNeighboursV2(localized, page);
		return { prev: found.prev, next: found.next };
	});
	const tocResolved = $derived([...(toc ?? [])] as TocItem[]);
	const groupText = $derived(page.group ?? (page.groupPath?.length ? page.groupPath.join(" / ") : ""));
	const searchItems: DocsSearchItem[] = $derived(
		localized.order
			.map((slug) => localized.pages[slug])
			.filter(Boolean)
			.filter((entry) => !entry.draft)
			.map((entry) => ({
				title: entry.title,
				href: hrefForSlug(entry.slug),
				slug: entry.slug,
				locale: resolvedLocale,
				group: entry.group ?? (entry.groupPath?.length ? entry.groupPath.join(" / ") : null),
				lede: entry.lede,
			})),
	);
	const persistence = $derived(site.product.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "docs");

	const updatedText = $derived(
		page.updated
			? (labels?.updated?.(formatDate(page.updated, { locale: resolvedLocale })) ??
				brandkit_kit_docs_updated({ date: formatDate(page.updated, { locale: resolvedLocale }) }))
			: undefined,
	);
	const reviewedText = $derived(
		page.reviewed
			? (labels?.reviewed?.(formatDate(page.reviewed, { locale: resolvedLocale })) ??
				brandkit_kit_docs_reviewed({ date: formatDate(page.reviewed, { locale: resolvedLocale }) }))
			: undefined,
	);
	const editHref = $derived(page.edit ?? (site.github ? site.github : undefined));
	const editText = $derived(
		page.edit ? (labels?.edit ?? brandkit_kit_docs_edit()) : (labels?.github?.(site.product) ?? brandkit_kit_docs_github({ product: site.product })),
	);
	const contentsLabel = $derived(labels?.contents ?? brandkit_kit_post_contents());
	const copyHeadingLabel = $derived(labels?.copyHeadingLink ?? brandkit_kit_docs_copy_heading_link());
	const pathResolved = $derived(path ?? hrefForSlug(page.slug));
	const alternateLocales = $derived(page.alternates?.map((alternate) => alternate.locale));

	let articleBody = $state<HTMLElement>();

	$effect(() => {
		const host = articleBody;
		if (!host) return;
		const copies: ReturnType<typeof mount>[] = [];
		const wraps: HTMLElement[] = [];
		const headings: HTMLElement[] = [];
		for (const heading of host.querySelectorAll<HTMLElement>("h2[id], h3[id]")) {
			heading.classList.add("group", "relative");
			headings.push(heading);
			if (heading.querySelector("[data-docs-heading-copy]")) continue;
			const wrap = document.createElement("span");
			wrap.dataset.docsHeadingCopy = "";
			wrap.className =
				"absolute top-1 start-0 -ms-8 inline-flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 motion-reduce:transition-none print:hidden";
			heading.append(wrap);
			wraps.push(wrap);
			copies.push(
				mount(CopyButton, {
					target: wrap,
					props: { text: location.origin + location.pathname + "#" + heading.id, copy: copyHeadingLabel },
				}),
			);
		}
		return () => {
			for (const copy of copies) void unmount(copy);
			for (const wrap of wraps) wrap.remove();
			for (const heading of headings) heading.classList.remove("group", "relative");
		};
	});
</script>

{#snippet docsHeader()}
	{#if header}
		{@render header()}
	{:else}
		<DocsHeader
			product={site.product}
			homeHref={home}
			github={site.github}
			versions={versionsResolved}
			locale={resolvedLocale}
			{searchItems}
			{searchIndexUrl}
			labels={{ version: labels?.version, github: labels?.github, search: labels?.search }}
			productSlot={product}
			{search}
			nav-end={navEnd}
		/>
	{/if}
{/snippet}

{#snippet docsFooter()}
	{#if chrome}
		<div data-slot="docs-footer" data-pagefind-ignore>
			{#if footer}
				{@render footer()}
			{:else}
				<SiteFooter />
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet stamps()}
	{#if updatedText}
		<span>{#if page.updated}<time datetime={isoDate(page.updated)}>{updatedText}</time>{:else}{updatedText}{/if}</span>
	{/if}
	{#if reviewedText}
		<span>{#if page.reviewed}<time datetime={isoDate(page.reviewed)}>{reviewedText}</time>{:else}{reviewedText}{/if}</span>
	{/if}
{/snippet}

<LocalizedHead path={pathResolved} locale={resolvedLocale} locales={alternateLocales} />
<Sidebar.Provider class="contents" style="--sidebar-width: 16rem" persistenceKey={persistence}>
	<SiteLayout
		head={{ title: page.title, description: page.lede ?? page.desc, canonical: false, pathname: pathResolved }}
		path={pathResolved}
		rhythm="flush"
		nav={false}
		footer={false}
		header={chrome ? docsHeader : undefined}
		footerContent={docsFooter}
		headContent={head}
		after={after}
	>
		<div {...rest} data-slot="docs-layout" class={cn("relative", className)} style="--docs-top: calc(var(--nav-h, 3.5rem) + 1rem)">
			<div
				data-docs-grid
				class={cn(
					"mx-auto grid w-full max-w-[90rem] gap-8 px-4 py-8 md:px-6",
					chrome && tocResolved.length
						? "lg:grid-cols-[16rem_minmax(0,1fr)_13rem]"
						: chrome
							? "lg:grid-cols-[16rem_minmax(0,1fr)]"
							: "lg:grid-cols-[minmax(0,1fr)]",
				)}
			>
				{#if chrome}
					<aside class="hidden min-w-0 md:block">
						<div class="sticky top-(--docs-top) max-h-[calc(100dvh-var(--docs-top)-2rem)] overflow-y-auto overscroll-contain [scrollbar-width:thin]">
							<DocsSidebar
								menu={localized.menu}
								currentSlug={page.slug}
								{hrefForSlug}
								homeHref={home}
								versions={versionsResolved}
								persistenceKey={persistence}
								labels={labels?.sidebar}
							/>
						</div>
					</aside>
				{/if}
				<article data-pagefind-body data-slot="docs-article" class="min-w-0">
					{#if groupText}<span class="sr-only" data-pagefind-meta="group">{groupText}</span>{/if}
					<span class="sr-only" data-pagefind-meta="locale" data-pagefind-filter={"locale:" + resolvedLocale}>{resolvedLocale}</span>
					<div class={cn("mx-auto w-full", measure)}>
						<DocsTitle title={page.title} lede={page.lede} trail={trailResolved} />
						{#if page.applies || updatedText || reviewedText}
							<div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
								{#if page.applies}<Tag tone="brand" marker>{page.applies}</Tag>{/if}
								{@render stamps()}
							</div>
						{/if}
						{#if tocResolved.length}
							<details class="mt-8 lg:hidden" data-pagefind-ignore>
								<summary class="flex cursor-pointer list-none items-center gap-2 rounded-control text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
									{contentsLabel}
								</summary>
								<div class="mt-4">
									<PostContents items={tocResolved} variant="inline" />
								</div>
							</details>
						{/if}
						<Prose class="mt-8">
							<div bind:this={articleBody}>
								{@render children?.()}
							</div>
						</Prose>
						{@render afterBody?.()}
						<div class="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-6 text-sm text-muted-foreground">
							{#if editHref}
								<a href={editHref} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-control outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
									<Pencil class="lucide size-4" aria-hidden="true" />
									{editText}
								</a>
							{:else}
								<span></span>
							{/if}
							<span class="flex flex-wrap items-center gap-x-4 gap-y-2">
								{@render stamps()}
							</span>
						</div>
						<DocsPager class="mt-8" prev={neighbours.prev} next={neighbours.next} labels={labels?.pager} />
						{@render related?.()}
					</div>
				</article>
				{#if chrome && tocResolved.length}
					<aside data-slot="docs-toc-rail" data-pagefind-ignore class="hidden min-w-0 lg:block">
						<div class="sticky top-(--docs-top) max-h-[calc(100dvh-var(--docs-top)-2rem)] overflow-y-auto overscroll-contain [scrollbar-width:thin]">
							<PostContents items={tocResolved} variant="rail" labels={{ contents: contentsLabel }} />
						</div>
					</aside>
				{/if}
			</div>
		</div>
	</SiteLayout>
</Sidebar.Provider>

<style>
	@media print {
		:global([data-slot="docs-header"]),
		:global([data-slot="docs-sidebar"]),
		:global([data-slot="docs-toc-rail"]),
		:global([data-slot="docs-footer"]) {
			display: none !important;
		}
		:global([data-docs-grid]) {
			display: block !important;
		}
		:global([data-slot="docs-article"] :is(h2, h3)) {
			break-after: avoid;
		}
		:global([data-slot="docs-article"] :is(pre, table, [data-slot="code-block"])) {
			break-inside: avoid;
		}
		:global([data-slot="docs-article"] :is(pre, code)) {
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
	}
</style>