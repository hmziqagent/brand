<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { DocsTitleProps } from "@hmziqrs/brand-core/props";
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import { brandkit_kit_breadcrumb_label } from "$paraglide/messages/brandkit_kit_breadcrumb_label.js";
	import { cn } from "$brand/brand-utils.js";
	import Rings from "$brand/components/rings.svelte";

	let {
		title,
		lede,
		trail = [],
		seed,
		thin = false,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsTitleProps & { class?: string } = $props();

	const crumbs = $derived(trail.map((step) => (typeof step === "string" ? { label: step } : step)));
	const breadcrumbLabel = $derived(brandkit_kit_breadcrumb_label());
</script>

<div {...rest} data-slot="docs-title" class={cn("relative overflow-x-clip", className)}>
	{#if seed}
		<Rings seed={seed} {thin} aria-hidden="true" role={undefined} class="pointer-events-none absolute -top-10 -end-4 w-60 max-w-[40%] opacity-90" />
	{/if}
	<div class="relative min-w-0">
		{#if crumbs.length > 0}
			<nav aria-label={breadcrumbLabel} class="mb-4">
				<ol class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
					{#each crumbs as crumb, i (i)}
						<li class="flex items-center gap-2">
							{#if i > 0}<ChevronRight class="lucide size-4 rtl:-scale-x-100" aria-hidden="true" />{/if}
							{#if crumb.href}
								<a href={crumb.href} class="rounded-control outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{crumb.label}</a>
							{:else}
								<span>{crumb.label}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		<h1 data-pagefind-meta="title" class="text-headline font-medium text-balance [overflow-wrap:anywhere]">{title}</h1>
		{#if lede}<p class={cn("mt-4 max-w-[34rem] text-muted-foreground", type.lede)}>{lede}</p>{/if}
	</div>
</div>
