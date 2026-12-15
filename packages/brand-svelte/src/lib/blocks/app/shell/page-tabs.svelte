<script lang="ts">
	import { brandkit_app_page_tabs_label } from "$paraglide/messages/brandkit_app_page_tabs_label.js";
	import Tag from "$brand/components/tag.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import type { PageTab, PageTabsProps } from "@hmziqrs/brand-core/props";

	let {
		tabs,
		label,
		labels,
		sticky = false,
		class: className,
		...rest
	}: PageTabsProps & Omit<HTMLAttributes<HTMLElement>, keyof PageTabsProps | "class"> & {
		class?: string;
	} = $props();

	const text = $derived({
		tabs: labels?.tabs ?? brandkit_app_page_tabs_label(),
	});

	let root: HTMLElement | undefined = $state();

	function onKeydown(event: KeyboardEvent) {
		if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) || !root) return;
		const items = [...root.querySelectorAll<HTMLElement>("[data-slot='page-tab']")];
		const at = items.indexOf(document.activeElement as HTMLElement);
		if (at < 0) return;
		const rtl = getComputedStyle(root).direction === "rtl";
		const last = items.length - 1;
		const forward = event.key === "ArrowRight" ? !rtl : event.key === "ArrowLeft" ? rtl : null;
		const target =
			event.key === "Home" ? 0
			: event.key === "End" ? last
			: forward ? (at + 1) % items.length
			: (at - 1 + items.length) % items.length;
		event.preventDefault();
		items[target]?.focus();
	}

	const tabClass = (active: boolean | undefined) =>
		cn(
			"-mb-px flex items-center gap-2 border-b-2 px-3 pt-2 pb-3 text-sm whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
			active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
		);
</script>

{#snippet content(tab: PageTab)}
	{tab.label}
	{#if tab.count !== undefined}
		<Tag>{tab.count}</Tag>
	{/if}
{/snippet}

{#if tabs.length}
	<nav
		bind:this={root}
		aria-label={label ?? text.tabs}
		data-slot="page-tabs"
		class={cn("overflow-x-auto", sticky && "sticky top-0 z-10 bg-background", className)}
		onkeydown={onKeydown}
		{...rest}
	>
		<ul class="flex items-stretch gap-1 border-b">
			{#each tabs as tab, i (i)}
				<li class="shrink-0">
					{#if tab.href}
						<a href={tab.href} data-slot="page-tab" aria-current={tab.active ? "page" : undefined} class={tabClass(tab.active)}>
							{@render content(tab)}
						</a>
					{:else}
						<button type="button" data-slot="page-tab" aria-current={tab.active ? "true" : undefined} class={tabClass(tab.active)} onclick={tab.onSelect}>
							{@render content(tab)}
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>
{/if}
