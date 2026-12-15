<script lang="ts">
	import { brandkit_app_collection_toolbar_search } from "$paraglide/messages/brandkit_app_collection_toolbar_search.js";
	import { brandkit_app_collection_toolbar_clear_search } from "$paraglide/messages/brandkit_app_collection_toolbar_clear_search.js";
	import { brandkit_app_collection_toolbar_updating } from "$paraglide/messages/brandkit_app_collection_toolbar_updating.js";
	import { brandkit_app_collection_toolbar_clear_filters } from "$paraglide/messages/brandkit_app_collection_toolbar_clear_filters.js";
	import { untrack } from "svelte";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import Search from "@lucide/svelte/icons/search";
	import X from "@lucide/svelte/icons/x";
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { debounced } from "$brand/blocks/app/state.svelte.js";
	import type { CollectionToolbarProps } from "@hmziqrs/brand-core/props";

	let {
		search,
		filters,
		clearFiltersHref,
		sort,
		count,
		busy = false,
		hotkey = true,
		labels,
		actions,
		selection,
		name = "q",
		class: className,
		...rest
	}: CollectionToolbarProps & Record<string, unknown> & {
		search?: { onChange?: (value: string) => void };
		filters?: import("svelte").Snippet;
		sort?: import("svelte").Snippet;
		count?: import("svelte").Snippet;
		actions?: import("svelte").Snippet;
		selection?: import("svelte").Snippet;
		class?: string;
	} = $props();

	let inputRef = $state<HTMLInputElement | null>(null);

	let text = $state(untrack(() => search?.value ?? ""));
	let emitted = untrack(() => search?.value ?? "");
	const q = debounced(() => text, 250);

	$effect(() => {
		if (search && q.current !== emitted) {
			emitted = q.current;
			search.onChange?.(q.current);
		}
	});
	$effect(() => {
		if (search && search.value !== emitted) {
			emitted = search.value;
			text = search.value;
		}
	});

	function applyNow(next: string) {
		text = next;
		if (search && emitted !== next) {
			emitted = next;
			search.onChange?.(next);
		}
	}

	function onInputKeydown(event: KeyboardEvent) {
		if (event.key === "Escape" && text) {
			event.preventDefault();
			applyNow("");
		}
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (!hotkey || !search || event.key !== "/" || event.defaultPrevented) return;
		const target = event.target as HTMLElement | null;
		if (target?.isContentEditable || (target && /^(input|textarea|select)$/i.test(target.tagName))) return;
		event.preventDefault();
		inputRef?.focus();
	}
	const ui = $derived({
		searchPlaceholder: labels?.searchPlaceholder ?? brandkit_app_collection_toolbar_search(),
		clearSearch: labels?.clearSearch ?? brandkit_app_collection_toolbar_clear_search(),
		updating: labels?.updating ?? brandkit_app_collection_toolbar_updating(),
		clearFilters: labels?.clearFilters ?? brandkit_app_collection_toolbar_clear_filters(),
	});
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div data-slot="collection-toolbar" class={cn(className)} {...rest}>
	{#if selection}
		{@render selection()}
	{:else}
		<div class="flex min-h-14 flex-col gap-3 rounded-card border border-border px-3 py-2 sm:flex-row sm:items-center">
			{#if search}
				<div class="relative w-full sm:w-60">
					<Search class="lucide pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
					<Input
						bind:ref={inputRef}
						bind:value={text}
						name={name}
						type="text"
						aria-label={search.label}
						placeholder={search.placeholder ?? ui.searchPlaceholder}
						enterkeyhint="search"
						class="peer ps-8 pe-8 h-11 md:text-base text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:transition-none"
						onkeydown={onInputKeydown}
					/>
					<button
							type="button"
							aria-label={ui.clearSearch}
							onclick={() => applyNow("")}
							class="absolute top-1/2 end-2 flex size-5 peer-placeholder-shown:hidden -translate-y-1/2 items-center justify-center rounded-control text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<X class="lucide size-4" aria-hidden="true" />
						</button>
				</div>
			{/if}
			<div class="flex min-w-0 items-center gap-2 sm:flex-wrap max-sm:-mx-3 max-sm:overflow-x-auto max-sm:px-3">
				{@render filters?.()}
				{@render sort?.()}
				{#if clearFiltersHref}
					<a
						href={clearFiltersHref}
						class="rounded-control text-sm whitespace-nowrap text-muted-foreground underline-offset-4 outline-none transition-colors hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						{ui.clearFilters}
					</a>
				{/if}
				<span class="flex items-center gap-2 sm:ms-auto">
					{#if count}
						<span class="flex items-center gap-2 text-sm whitespace-nowrap text-muted-foreground">
							<span class={busy ? undefined : "hidden"} data-busy-spinner>
								<span class="sr-only" role="status">{ui.updating}</span>
								<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
							</span>
							{@render count()}
						</span>
					{/if}
					{@render actions?.()}
				</span>
			</div>
		</div>
	{/if}
</div>
