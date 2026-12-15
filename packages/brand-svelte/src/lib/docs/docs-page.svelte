<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";

	let {
		title,
		lead,
		children,
		class: className,
	}: {
		title: string;
		lead?: Snippet;
		children: Snippet;
		class?: string;
	} = $props();

	let article: HTMLElement | undefined = $state();
	let toc = $state<{ id: string; text: string }[]>([]);
	let active = $state("");

	function slug(text: string) {
		return text
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, "")
			.trim()
			.replace(/\s+/g, "-");
	}

	function jump(event: MouseEvent, id: string) {
		event.preventDefault();
		document.getElementById(id)?.scrollIntoView();
		history.replaceState(null, "", `#${id}`);
	}

	$effect(() => {
		if (!article) return;
		const headings = Array.from(article.querySelectorAll<HTMLElement>("h2"));
		const items = headings.map((heading, index) => {
			const text = heading.textContent?.trim() ?? "";
			const id = heading.id || slug(text) || `section-${index + 1}`;
			heading.id = id;
			return { id, text };
		});
		toc = items;
		if (!active && items[0]) active = items[0].id;
		const recompute = () => {
			const line = window.innerHeight * 0.3;
			let current = items[0]?.id ?? "";
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top < line) current = heading.id;
			}
			if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
				current = items[items.length - 1]?.id ?? current;
			}
			active = current;
		};
		const observer = new IntersectionObserver(recompute);
		for (const heading of headings) observer.observe(heading);
		return () => observer.disconnect();
	});
</script>

<div class="mx-auto flex w-full max-w-[1360px] items-start min-[1400px]:gap-16">
	<article
		bind:this={article}
		class={cn(
			"docs-page mx-auto flex w-full min-w-0 max-w-[1080px] flex-col gap-4 px-6 py-12 sm:px-12 sm:py-16 font-sans text-sm antialiased min-[1400px]:mx-0",
			"[&_h2]:mt-12 [&_h2]:mb-0 [&_h2]:scroll-mt-6 [&_h2]:border-b [&_h2]:pb-1 [&_h2]:text-section [&_h2]:font-normal [&_h3]:mt-8 [&_h3]:scroll-mt-6 [&_h3]:text-xl [&_h3]:font-semibold",
			"[&_strong]:font-semibold [&_code:not(pre_code)]:font-mono",
			"[&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-[0.25em] [&_ul]:ps-8 [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-[0.25em] [&_ol]:ps-8 [&_li::marker]:text-muted-foreground",
			"[&_[data-bare]]:list-none [&_[data-bare]]:flex-row [&_[data-bare]]:ps-0",
			"[&_table]:border-collapse max-md:[&_table]:block max-md:[&_table]:max-w-full max-md:[&_table]:overflow-x-auto [&_table]:text-sm [&_th]:border-b [&_th]:pe-6 [&_th]:pb-2 [&_th]:text-start [&_th]:font-medium [&_td]:border-b [&_td]:py-3 [&_td]:pe-6 [&_td]:align-top",
			"[&_[data-panel]]:overflow-hidden [&_[data-panel]]:rounded-card [&_[data-panel]]:border [&_[data-panel]]:bg-background [&_[data-panel]]:p-6",
			className,
		)}
	>
		<header class="flex flex-col gap-3 border-b border-border pb-12">
			<h1 class="text-section font-semibold text-balance">{title}</h1>
			{#if lead}
				<div class="max-w-[72ch] text-sm text-muted-foreground">{@render lead()}</div>
			{/if}
		</header>
		{@render children()}
	</article>
	<aside
		class="sticky top-0 hidden max-h-screen w-56 shrink-0 overflow-y-auto py-16 min-[1400px]:block"
		aria-label="Table of contents"
	>
		<nav class="flex flex-col">
			<p class="pb-3 text-xs font-medium text-muted-foreground">On this page</p>
			<div class="flex flex-col border-s border-border">
				{#each toc as item (item.id)}
					<a
						href="#{item.id}"
						onclick={(event) => jump(event, item.id)}
						class={cn(
							"-ms-px border-s-2 py-2 ps-4 text-sm transition-colors motion-reduce:transition-none",
							item.id === active
								? "border-primary text-foreground"
								: "border-transparent text-muted-foreground hover:text-foreground",
						)}
					>
						{item.text}
					</a>
				{/each}
			</div>
		</nav>
	</aside>
</div>

<style>
	:global(:where(article.docs-page) h2:first-of-type) {
		margin-top: 0;
	}
	:global(:where(article.docs-page) a:not(:where([data-panel], [data-preview]) *)) {
		color: var(--primary);
		text-decoration: underline;
		text-decoration-thickness: 0.5px;
		text-underline-offset: 0.11em;
	}
	:global(:where(article.docs-page) code:not(:where(pre, [data-panel], [data-preview]) code)) {
		margin: 0 2px;
		padding: 3px 5px;
		border: 1px solid var(--border);
		border-radius: 0.2em;
		background-color: color-mix(in oklab, var(--primary) 15%, transparent);
		color: color-mix(in srgb, var(--foreground) 70%, transparent);
		font-size: var(--text-xs);
		line-height: 1;
		white-space: nowrap;
	}
	@media (width < 40rem) {
		:global(:where(article.docs-page) code:not(:where(pre, [data-panel], [data-preview]) code)) {
			white-space: normal;
			overflow-wrap: anywhere;
		}
	}
	:global(:where(article.docs-page) table code:not(:where([data-panel], [data-preview]) code)) {
		border-color: color-mix(in srgb, var(--foreground) 5%, transparent);
		background-color: color-mix(in srgb, var(--foreground) 2%, transparent);
		color: var(--foreground);
	}
	:global(:where(article.docs-page) > table) {
		align-self: start;
		margin: 0;
		border-collapse: collapse;
		font-size: var(--text-sm);
		line-height: 24px;
	}
	:global(:where(article.docs-page) > table :where(th, td)) {
		border: 1px solid var(--border);
		padding: 6px 13px;
		text-align: start;
		vertical-align: middle;
	}
	:global(:where(article.docs-page) > table > thead :where(th)) {
		text-align: center;
		font-weight: var(--font-weight-semibold);
	}
	:global(:where(article.docs-page) > table > tbody :where(tr:nth-of-type(2n))) {
		background-color: var(--card);
	}
	:global(:where(article.docs-page) :where(table) :where(tbody tr:hover)) {
		background-color: color-mix(in srgb, var(--foreground) 4%, transparent);
	}
</style>
