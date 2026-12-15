<script lang="ts">
	import { brandkit_app_page_header_tabs } from "$paraglide/messages/brandkit_app_page_header_tabs.js";
	import { brandkit_app_page_header_breadcrumb } from "$paraglide/messages/brandkit_app_page_header_breadcrumb.js";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import PageTabs from "./page-tabs.svelte";
	import { cn } from "$brand/brand-utils.js";
	import { isActive } from "@hmziqrs/brand-core/app/nav";
	import type { AppPageHeaderProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		title,
		description,
		breadcrumbs,
		back,
		actions,
		tabs,
		currentPath,
		tabsLabel,
		labels,
		class: className,
		...rest
	}: Omit<AppPageHeaderProps, "title" | "description"> & {
		title: Snippet | string;
		description?: Snippet | string;
		actions?: Snippet;
		class?: string;
	} & Omit<HTMLAttributes<HTMLElement>, keyof AppPageHeaderProps | "title" | "description" | "class"> = $props();
	const text = $derived({
		tabs: labels?.tabs ?? brandkit_app_page_header_tabs(),
		breadcrumb: labels?.breadcrumb ?? brandkit_app_page_header_breadcrumb(),
	});
</script>

<header data-slot="app-page-header" class={cn("flex flex-col gap-4", className)} {...rest}>
	{#if back}
		<a
			href={back.href}
			class="inline-flex w-fit items-center gap-2 rounded-control text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
		>
			<ArrowLeft class="lucide size-4" />
			{back.label}
		</a>
	{/if}
	{#if breadcrumbs && breadcrumbs.length > 0}
		<nav aria-label={text.breadcrumb} class={back ? "hidden md:block" : undefined}>
			<ol class="text-muted-foreground flex flex-wrap items-center gap-2 text-sm sm:gap-3">
				{#each breadcrumbs as crumb, at (at)}
					{@const last = at === breadcrumbs.length - 1}
					<li data-slot="breadcrumb-item" class="inline-flex items-center gap-2">
						{#if crumb.href && !last}
							<a
								href={crumb.href}
								data-slot="breadcrumb-link"
								class="rounded-control outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
							>
								{crumb.label}
							</a>
						{:else}
							<span data-slot="breadcrumb-page" aria-current="page" class="text-foreground font-normal">
								{crumb.label}
							</span>
						{/if}
					</li>
					{#if !last}
						<li role="presentation" aria-hidden="true" data-slot="breadcrumb-separator" class="[&>svg]:size-4">
							<ChevronRight class="lucide" />
						</li>
					{/if}
				{/each}
			</ol>
		</nav>
	{/if}

	<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div class="min-w-0">
			<h1 class="text-xl font-medium [overflow-wrap:anywhere]">
				{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
			</h1>
			{#if description}
				<p class="mt-2 max-w-prose text-sm text-muted-foreground">
					{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
				</p>
			{/if}
		</div>
		{#if actions}
			<div class="flex flex-wrap items-center gap-2 sm:justify-end">
				{@render actions()}
			</div>
		{/if}
	</div>

	{#if tabs?.length}
		<PageTabs
			tabs={tabs.map((tab) => ({ ...tab, active: currentPath ? isActive(tab.href, currentPath) : false }))}
			label={tabsLabel}
			labels={{ tabs: text.tabs }}
		/>
	{/if}
</header>
