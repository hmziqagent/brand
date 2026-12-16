<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ProviderPageProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import FaqSection from "$brand/blocks/site/faq-section.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import DataTable from "$brand/components/data-table.svelte";
	import ProviderCard from "$brand/components/provider-card.svelte";

	let {
		data,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProviderPageProps & { class?: string } = $props();
</script>

<div {...rest} data-slot="provider-page" class={cn("flex min-w-0 flex-col gap-12", className)}>
	<PageIntro title={data.title} accent={data.accent} lede={data.lede} />
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.providers as provider (provider.id)}<ProviderCard {provider} {labels} />{/each}
	</div>
	{#if data.compare}<DataTable columns={data.compare.columns} rows={data.compare.rows} />{/if}
	{#if data.faq}<FaqSection faq={data.faq} />{/if}
</div>