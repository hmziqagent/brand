<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import PagerLink from "$brand/components/pager-link.svelte";
	import { brandkit_kit_docs_pager } from "$paraglide/messages/brandkit_kit_docs_pager.js";
	import { brandkit_common_previous } from "$paraglide/messages/brandkit_common_previous.js";
	import { brandkit_common_next } from "$paraglide/messages/brandkit_common_next.js";
	import type { DocsPagerProps } from "@hmziqrs/brand-core/props";

	let { prev, next, labels, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsPagerProps & { class?: string } = $props();

	const label = $derived(labels?.label ?? brandkit_kit_docs_pager());
	const previousLabel = $derived(labels?.previous ?? brandkit_common_previous());
	const nextLabel = $derived(labels?.next ?? brandkit_common_next());
	const card = "min-w-0 w-full flex-col gap-2 rounded-card p-6 ring-1 ring-foreground/10 transition-shadow hover:ring-primary/50 motion-reduce:transition-none";
</script>

{#if prev || next}
	<nav {...rest} data-slot="docs-pager" aria-label={label} class={cn("grid grid-cols-2 gap-4", className)}>
		{#if prev}
			<PagerLink href={prev.href} kind="prev" label={previousLabel} class={cn(card, "items-start")}>
				<b class="font-medium text-foreground [overflow-wrap:anywhere]">{prev.title}</b>
			</PagerLink>
		{:else}
			<span aria-hidden="true"></span>
		{/if}
		{#if next}
			<PagerLink href={next.href} kind="next" label={nextLabel} class={cn(card, "items-end text-end")}>
				<b class="font-medium text-foreground [overflow-wrap:anywhere]">{next.title}</b>
			</PagerLink>
		{:else}
			<span aria-hidden="true"></span>
		{/if}
	</nav>
{/if}
