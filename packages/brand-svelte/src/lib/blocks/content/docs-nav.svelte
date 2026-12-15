<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { brandkit_kit_docs_nav } from "$paraglide/messages/brandkit_kit_docs_nav.js";
	import { brandkit_kit_docs_no_match } from "$paraglide/messages/brandkit_kit_docs_no_match.js";
	import { matchesSearch } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import { cn } from "$brand/brand-utils.js";
	import RailNav from "$brand/components/rail-nav.svelte";
	import type { DocsNavProps } from "@hmziqrs/brand-core/props";

	let {
		menu,
		current,
		go,
		query = "",
		labels,
		inside,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsNavProps & { inside?: Snippet; class?: string } = $props();

	const label = $derived(labels?.label ?? brandkit_kit_docs_nav());
	const noMatch = (value: string) => (labels?.noMatch ? labels.noMatch(value) : brandkit_kit_docs_no_match({ query: value }));
	const groups = $derived(menu.map((g) => ({ ...g, pages: g.pages.filter((p) => matchesSearch(p.title, query, brandLocale())) })).filter((g) => g.pages.length > 0));
</script>

<nav {...rest} data-slot="docs-menu" aria-label={label} class={cn("flex flex-col gap-6 text-sm", className)}>
	{#each groups as g, gi (gi)}
		<div data-docs-group class="flex flex-col gap-2">
			{#if g.group}<h2 class="text-xs font-medium text-muted-foreground">{g.group}</h2>{/if}
			<RailNav
				items={g.pages.map((p) => ({
					id: p.key ?? p.href ?? "",
					label: p.title,
					href: p.key ? go(p.key) : p.href,
					external: !p.key,
					itemAttrs: { "data-docs-page": "" },
					linkAttrs: p.key ? { "data-docs-key": p.key } : undefined,
				}))}
				{current}
				kind="page"
			>
				{#snippet after()}{#if inside}{@render inside()}{/if}{/snippet}
			</RailNav>
		</div>
	{:else}
		<p class="text-sm text-muted-foreground">{noMatch(query)}</p>
	{/each}
</nav>
