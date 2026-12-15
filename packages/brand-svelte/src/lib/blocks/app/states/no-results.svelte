<script lang="ts">
	import { brandkit_app_no_results_default_noun } from "$paraglide/messages/brandkit_app_no_results_default_noun.js";
	import { brandkit_app_no_results_filtered_title } from "$paraglide/messages/brandkit_app_no_results_filtered_title.js";
	import { brandkit_app_no_results_query_title } from "$paraglide/messages/brandkit_app_no_results_query_title.js";
	import { brandkit_app_no_results_search_title } from "$paraglide/messages/brandkit_app_no_results_search_title.js";
	import { brandkit_app_no_results_filtered_description } from "$paraglide/messages/brandkit_app_no_results_filtered_description.js";
	import { brandkit_app_no_results_search_description } from "$paraglide/messages/brandkit_app_no_results_search_description.js";
	import { brandkit_app_no_results_clear_filters } from "$paraglide/messages/brandkit_app_no_results_clear_filters.js";
	import { brandkit_app_no_results_clear_search } from "$paraglide/messages/brandkit_app_no_results_clear_search.js";
	import FilterX from "@lucide/svelte/icons/filter-x";
	import SearchX from "@lucide/svelte/icons/search-x";
	import { Button } from "$brand/ui/button/index.js";
	import EmptyState from "./empty-state.svelte";
	import type { NoResultsProps } from "@hmziqrs/brand-core/props";

	let {
		query = "",
		filtered = false,
		clearHref,
		onClear,
		noun,
		labels,
		class: className,
		...rest
	}: NoResultsProps & { class?: string } & Record<string, unknown> = $props();

	const text = $derived({
		defaultNoun: labels?.defaultNoun ?? brandkit_app_no_results_default_noun(),
		filteredTitle: (value: string) => labels?.filteredTitle?.(value) ?? brandkit_app_no_results_filtered_title({ noun: value }),
		queryTitle: (value: string) => labels?.queryTitle?.(value) ?? brandkit_app_no_results_query_title({ query: value }),
		searchTitle: labels?.searchTitle ?? brandkit_app_no_results_search_title(),
		filteredDescription: labels?.filteredDescription ?? brandkit_app_no_results_filtered_description(),
		searchDescription: labels?.searchDescription ?? brandkit_app_no_results_search_description(),
		clearFilters: labels?.clearFilters ?? brandkit_app_no_results_clear_filters(),
		clearSearch: labels?.clearSearch ?? brandkit_app_no_results_clear_search(),
	});
	const shownNoun = $derived(noun ?? text.defaultNoun);
	const title = $derived(
		filtered ? text.filteredTitle(shownNoun) : query ? text.queryTitle(query) : text.searchTitle,
	);
	const description = $derived(filtered ? text.filteredDescription : text.searchDescription);
	const label = $derived(filtered ? text.clearFilters : text.clearSearch);
	const Icon = $derived(filtered ? FilterX : SearchX);
</script>

<EmptyState data-slot="no-results" icon={Icon} {title} {description} class={className} {...rest}>
	{#snippet actions()}
		{#if onClear}
			<Button variant="outline" onclick={onClear}>{label}</Button>
		{:else if clearHref}
			<Button variant="outline" href={clearHref}>{label}</Button>
		{/if}
	{/snippet}
</EmptyState>
