<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { SitePageProps } from "@hmziqrs/brand-core/props";
	import Section from "./section.svelte";
	import PageIntro from "./page-intro.svelte";
	import BackLink from "./back-link.svelte";

	let {
		title,
		accent,
		lede,
		note,
		size = "title",
		layout = "stack",
		back,
		class: className,
		actions,
		aside,
		after,
		children,
		...rest
	}: SitePageProps &
		Omit<HTMLAttributes<HTMLElement>, keyof SitePageProps | "class" | "children"> & {
			class?: string;
			actions?: Snippet;
			aside?: Snippet;
			after?: Snippet;
			children?: Snippet;
		} = $props();

	const split = $derived(layout === "split" && Boolean(aside));
</script>

<Section data-slot="site-page" data-layout={layout} class={className} {...rest}>
	<div class={cn("flex flex-col gap-12", split && "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16")}>
		<div class="flex min-w-0 flex-col gap-12">
			<PageIntro {title} {accent} {lede} {note} {size}>
				{#if actions}<div class="flex flex-wrap gap-3 pt-2">{@render actions()}</div>{/if}
			</PageIntro>
			{#if children}<div data-slot="site-page-body" class="min-w-0">{@render children()}</div>{/if}
		</div>
		{#if aside}<aside data-slot="site-page-aside" class="min-w-0">{@render aside()}</aside>{/if}
	</div>
	{#if back}
		<div data-slot="site-page-back" class="border-t pt-6">
			<BackLink href={back.href} label={back.label} />
		</div>
	{/if}
</Section>
{@render after?.()}
