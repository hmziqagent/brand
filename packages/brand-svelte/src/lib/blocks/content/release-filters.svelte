<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandkit_common_all } from "$paraglide/messages/brandkit_common_all.js";
	import { brandkit_kit_changelog_search } from "$paraglide/messages/brandkit_kit_changelog_search.js";
	import { brandkit_kit_changelog_open_older } from "$paraglide/messages/brandkit_kit_changelog_open_older.js";
	import { brandkit_kit_changelog_fold } from "$paraglide/messages/brandkit_kit_changelog_fold.js";
	import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
	import { ALL_KINDS, kindsOf } from "@hmziqrs/brand-core/changelog";
	import { cn } from "$brand/brand-utils.js";
	import SearchBox from "$brand/blocks/site/search-box.svelte";
	import TopicChips from "$brand/blocks/site/topic-chips.svelte";
	import { kindTone } from "./types.js";
	import type { ReleaseFiltersProps } from "@hmziqrs/brand-core/props";

	let {
		releases,
		kind = $bindable(ALL_KINDS),
		query = $bindable(""),
		folds = 0,
		open = false,
		onOpen,
		search,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleaseFiltersProps & { onOpen?: (open: boolean) => void; class?: string } = $props();

	const all = brandkit_common_all();
	const searchLabel = $derived(search ?? labels?.search ?? brandkit_kit_changelog_search());
	const openOlder = (count: number) => (labels?.openOlder ? labels.openOlder(count) : brandkit_kit_changelog_open_older({ count }));
	const fold = $derived(labels?.fold ?? brandkit_kit_changelog_fold());
	const kinds = $derived([ALL_KINDS, ...kindsOf(releases)]);
	const itemText = (k: string) => (k === ALL_KINDS ? all : k);
</script>

<div {...rest} data-slot="release-filters" data-all={ALL_KINDS} class={cn("flex flex-wrap items-center gap-3", className)}>
	<div data-release-search class="contents">
		<SearchBox label={searchLabel} value={query} onChange={(v) => (query = v)} class="w-full sm:w-auto sm:min-w-72" />
	</div>
	<TopicChips items={kinds} value={kind} itemText={itemText} onChange={(v) => (kind = v)} tone={(k) => (k === ALL_KINDS ? undefined : kindTone[k])} />
	<button
		type="button"
		data-release-open-all
		data-open={openOlder(folds)}
		data-fold={fold}
		hidden={folds === 0}
		aria-pressed={open ? "true" : "false"}
		onclick={() => onOpen?.(!open)}
		class="inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-foreground aria-pressed:text-foreground motion-reduce:transition-none sm:ms-auto"
	>
		<ChevronsUpDown class="lucide size-4" />
		<span data-label>{open ? fold : openOlder(folds)}</span>
	</button>
</div>
