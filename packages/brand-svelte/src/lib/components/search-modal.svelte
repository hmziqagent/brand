<script lang="ts">
	import { untrack } from "svelte";
	import { Dialog } from "bits-ui";
	import type { HTMLAttributes } from "svelte/elements";
	import type { CommandPaletteItem } from "@hmziqrs/brand-core/data";
	import type { SearchModalProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { Kbd } from "$brand/ui/kbd/index.js";
	import { brandkit_command_palette_nothing_matches } from "$paraglide/messages/brandkit_command_palette_nothing_matches.js";
	import { brandkit_command_palette_placeholder } from "$paraglide/messages/brandkit_command_palette_placeholder.js";
	import { brandkit_command_search_hint } from "$paraglide/messages/brandkit_command_search_hint.js";
	import { brandkit_command_search_loading } from "$paraglide/messages/brandkit_command_search_loading.js";
	import { brandkit_command_search_results_label } from "$paraglide/messages/brandkit_command_search_results_label.js";
	import Glass from "./glass.svelte";

	const formId = $props.id();

	let {
		open = $bindable(false),
		placeholder: placeholderProp,
		hotkey = true,
		results = [],
		loading = false,
		query: queryProp = "",
		labels,
		onquery,
		onselect,
		class: className,
		...rest
	}: SearchModalProps & Omit<HTMLAttributes<HTMLElement>, keyof SearchModalProps | "children" | "class"> & { class?: string } = $props();

	const uid = `search-modal-${formId}`;
	const listId = `${uid}-list`;

	let search = $state(untrack(() => queryProp ?? ""));
	let highlighted = $state(0);
	let previousQuery = untrack(() => queryProp ?? "");
	let wasOpen = untrack(() => open);

	const t = $derived({
		placeholder: placeholderProp ?? brandkit_command_palette_placeholder(),
		loading: labels?.loading ?? brandkit_command_search_loading(),
		resultsLabel: labels?.resultsLabel ?? brandkit_command_search_results_label(),
		hint: labels?.hint ?? brandkit_command_search_hint(),
		nothingMatches: labels?.nothingMatches ?? ((value: string) => brandkit_command_palette_nothing_matches({ search: value })),
	});

	const current = $derived<CommandPaletteItem | undefined>(results[highlighted] ?? results[0]);

	$effect(() => {
		const incoming = queryProp ?? "";
		if (incoming !== previousQuery) {
			previousQuery = incoming;
			search = incoming;
			highlighted = 0;
		}
	});

	$effect(() => {
		const isOpen = open;
		const count = results.length;
		untrack(() => {
			if (highlighted >= count) highlighted = Math.max(0, count - 1);
		});
		if (wasOpen && !isOpen) {
			wasOpen = false;
			untrack(() => {
				if (search !== "") {
					search = "";
					previousQuery = "";
					onquery?.("");
				}
				highlighted = 0;
			});
		} else if (isOpen) {
			wasOpen = true;
		}
	});

	function choose(item: CommandPaletteItem): void {
		onselect?.(item);
		open = false;
		if (item.href) location.assign(item.href);
	}

	function move(dir: 1 | -1): void {
		if (!results.length) return;
		highlighted = (highlighted + dir + results.length) % results.length;
	}

	function onWindowKey(event: KeyboardEvent): void {
		if (!hotkey || event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		open = !open;
	}

	function onSearchKey(event: KeyboardEvent): void {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			move(event.key === "ArrowDown" ? 1 : -1);
			return;
		}
		if (event.key === "Enter" && current) {
			event.preventDefault();
			choose(current);
		}
	}

	function onInput(event: Event): void {
		const value = (event.currentTarget as HTMLInputElement).value;
		highlighted = 0;
		onquery?.(value);
	}
</script>

<svelte:window onkeydown={onWindowKey} />

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-background/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
		<Dialog.Content
			class="fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
		>
			<Dialog.Title class="sr-only">{t.resultsLabel}</Dialog.Title>
			<Glass data-slot="search-modal" variant="smoke" class={cn("relative flex flex-col overflow-hidden rounded-overlay shadow-overlay", className)} {...rest}>
				<div role="presentation" data-search-root onkeydown={onSearchKey}>
					<label for={`${uid}-input`} class="sr-only">{t.resultsLabel}</label>
					<div class="flex h-14 items-center gap-3 px-6">
						<input
							id={`${uid}-input`}
							bind:value={search}
							type="text"
							role="combobox"
							aria-expanded="true"
							aria-autocomplete="list"
							aria-controls={listId}
							aria-activedescendant={current ? `${uid}-result-${highlighted}` : undefined}
							data-search-input
							placeholder={t.placeholder}
							autocomplete="off"
							autocorrect="off"
							spellcheck="false"
							oninput={onInput}
							class="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
						/>
						<span class="flex gap-1"><Kbd class="bg-foreground/8">esc</Kbd></span>
					</div>
					<div
						id={listId}
						tabindex="0"
						role="listbox"
						aria-label={t.resultsLabel}
						aria-busy={loading}
						data-search-list
						class="max-h-[22rem] overflow-y-auto border-t px-2 py-2 outline-none [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
					>
						{#if loading}
							<div role="status" data-search-loading class="px-3 py-12 text-center text-sm text-muted-foreground">{t.loading}</div>
						{:else if results.length === 0}
							<div data-search-empty class="px-3 py-12 text-center text-sm text-muted-foreground">{t.nothingMatches(search)}</div>
						{:else}
							{#each results as item, i (item.id)}
								<div
									id={`${uid}-result-${i}`}
									role="option"
									aria-selected={i === highlighted}
									data-selected={i === highlighted ? "" : undefined}
									tabindex="-1"
									data-search-item
									data-value={item.id}
									data-href={item.href}
									onclick={() => choose(item)}
									onpointermove={() => (highlighted = i)}
																onkeydown={(event) => { if (event.key === "Enter" || event.key === " ") choose(item); }}
									class="flex min-h-11 cursor-default items-center gap-3 rounded-card-inner px-3 py-2 text-sm outline-none data-selected:bg-foreground/8"
								>
									<span class="flex min-w-0 flex-1 flex-col gap-1">
										<span class="truncate">{item.title}</span>
										{#if item.excerpt ?? item.subtitle}<span class="truncate text-muted-foreground">{item.excerpt ?? item.subtitle}</span>{/if}
									</span>
									<span class="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
										{#if item.kind}<span>{item.kind}</span>{/if}
										{#if item.meta}<span>{item.meta}</span>{/if}
										{#if item.shortcut}<span class="flex gap-1">{#each item.shortcut as key, j (j)}<Kbd class="bg-foreground/8">{key}</Kbd>{/each}</span>{/if}
									</span>
								</div>
							{/each}
						{/if}
					</div>
					<div class="flex h-11 items-center gap-3 border-t px-4 text-xs">
						<span class="min-w-0 flex-1 truncate text-muted-foreground">{t.hint}</span>
					</div>
				</div>
			</Glass>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>