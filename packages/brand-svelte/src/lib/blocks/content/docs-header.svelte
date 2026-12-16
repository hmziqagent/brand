<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import Check from "@lucide/svelte/icons/check";
	import type { DocsVersion } from "@hmziqrs/brand-core/docs-reference";
	import type { DocsSearchItem, DocsSearchLabels } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_docs_github } from "$paraglide/messages/brandkit_kit_docs_github.js";
	import { brandkit_kit_docs_version } from "$paraglide/messages/brandkit_kit_docs_version.js";
	import { cn } from "$brand/brand-utils.js";
	import * as Sidebar from "$brand/ui/sidebar/index.js";
	import SocialIcon from "$brand/components/social-icon.svelte";
	import Tag from "$brand/components/tag.svelte";
	import ThemeToggle from "$brand/components/theme-toggle.svelte";
	import Wordmark from "$brand/components/wordmark.svelte";
	import DocsSearch from "./docs-search.svelte";

	interface Props extends Omit<HTMLAttributes<HTMLElement>, "class"> {
		product: string;
		homeHref?: string;
		github?: string;
		versions?: DocsVersion[];
		locale?: string;
		searchItems?: DocsSearchItem[];
		searchIndexUrl?: string;
		labels?: {
			version?: string;
			github?: (product: string) => string;
			search?: Partial<DocsSearchLabels>;
		};
		productSlot?: Snippet;
		search?: Snippet;
		"nav-end"?: Snippet;
		class?: string;
	}

	let {
		product,
		homeHref = "/",
		github,
		versions = [],
		locale,
		searchItems,
		searchIndexUrl,
		labels,
		productSlot,
		search,
		"nav-end": navEnd,
		class: className, ...rest
	}: Props = $props();

	const current = $derived(versions.find((version) => version.current) ?? (versions.length === 1 ? versions[0] : undefined));
	const multiple = $derived(versions.length > 1);
	const versionLabel = $derived(labels?.version ?? brandkit_kit_docs_version());
	const githubLabel = $derived(labels?.github ? labels.github(product) : brandkit_kit_docs_github({ product }));
</script>

<header {...rest} data-slot="docs-header" data-pagefind-ignore class={cn("sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm", className)}>
	<div class="flex h-14 items-center gap-3 px-4 md:px-6">
		<Sidebar.Trigger class="md:hidden" />
		<a
			href={homeHref}
			aria-label={product}
			class="flex shrink-0 items-baseline gap-2 rounded-control text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			<Wordmark name={product} />
		</a>
		{#if productSlot}
			<span class="hidden min-w-0 truncate text-sm text-muted-foreground lg:inline">{@render productSlot()}</span>
		{/if}
		{#if multiple}
			<details data-slot="docs-version-switcher" class="relative inline-block shrink-0">
				<summary
					aria-label={versionLabel}
					class="flex cursor-pointer list-none items-center gap-1 rounded-control px-2 py-1 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden"
				>
					{current?.label ?? versions[0]?.label}
				</summary>
				<ul
					aria-label={versionLabel}
					class="absolute end-0 z-50 mt-1 flex min-w-36 flex-col gap-1 rounded-overlay bg-popover p-1 text-popover-foreground shadow-overlay ring-1 ring-foreground/10"
				>
					{#each versions as version (version.href)}
						<li>
							<a
								href={version.href}
								aria-current={version.current ? "page" : undefined}
								class="flex items-center justify-between gap-3 rounded-overlay-inner px-2 py-2 text-sm whitespace-nowrap hover:bg-muted"
							>
								<span>{version.label}</span>
								{#if version.current}<Check class="lucide" aria-hidden="true" />{/if}
							</a>
						</li>
					{/each}
				</ul>
			</details>
		{:else if current}
			<Tag class="shrink-0"><a href={current.href} aria-current={current.current ? "page" : undefined} class="outline-none">{current.label}</a></Tag>
		{/if}
		<div class="ms-auto w-9 min-w-0 shrink-0 sm:w-56 lg:w-72">
			{#if search}
				{@render search()}
			{:else}
				<DocsSearch items={searchItems} {locale} indexUrl={searchIndexUrl} labels={labels?.search} />
			{/if}
		</div>
		{@render navEnd?.()}
		<ThemeToggle class="shrink-0" />
		{#if github}
			<a
				href={github}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={githubLabel}
				class="inline-flex size-9 shrink-0 items-center justify-center rounded-control outline-none transition-colors hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<SocialIcon platform="github" />
			</a>
		{/if}
	</div>
</header>

<style>
	:global(:root:has([data-slot="docs-header"])) {
		--nav-h: 3.5rem;
	}
</style>