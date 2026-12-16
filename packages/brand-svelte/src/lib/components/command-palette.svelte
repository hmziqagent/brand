<script lang="ts" module>
	import type { Component } from "svelte";
	import type { CommandPaletteAction, CommandPaletteItem } from "@hmziqrs/brand-core/data";

	export type PaletteAction = CommandPaletteAction & { icon?: Component; onSelect?: () => void };
	export type PaletteItem = Omit<CommandPaletteItem, "actions"> & {
		icon?: Component;
		onSelect?: () => void;
		actions?: PaletteAction[];
	};
	export type PaletteGroup = { heading: string; items: PaletteItem[] };
</script>

<script lang="ts">
	import { Command, Dialog } from "bits-ui";
	import CornerDownLeft from "@lucide/svelte/icons/corner-down-left";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { CommandPaletteProps } from "@hmziqrs/brand-core/props";
	import { searchScore } from "@hmziqrs/brand-core/command-score";
	import { brandLocale } from "$brand/i18n.js";
	import { cn } from "$brand/brand-utils.js";
	import { Kbd } from "$brand/ui/kbd/index.js";
	import Glass from "./glass.svelte";
	import ListRow from "./list-row.svelte";
	import { brandkit_common_open } from "$paraglide/messages/brandkit_common_open.js";
	import { brandkit_command_palette_actions } from "$paraglide/messages/brandkit_command_palette_actions.js";
	import { brandkit_command_palette_actions_for } from "$paraglide/messages/brandkit_command_palette_actions_for.js";
	import { brandkit_command_palette_nothing_matches } from "$paraglide/messages/brandkit_command_palette_nothing_matches.js";
	import { brandkit_command_palette_placeholder } from "$paraglide/messages/brandkit_command_palette_placeholder.js";
	import { brandkit_command_palette_search_actions } from "$paraglide/messages/brandkit_command_palette_search_actions.js";
	import { brandkit_command_palette_suggestions } from "$paraglide/messages/brandkit_command_palette_suggestions.js";
	import { brandkit_command_palette_title } from "$paraglide/messages/brandkit_command_palette_title.js";

	let {
		groups,
		open = $bindable(false),
		modal = true,
		placeholder,
		hotkey = true,
		labels,
		context,
		onselect,
		class: className,
		...rest
	}: Omit<CommandPaletteProps, "groups"> & Omit<HTMLAttributes<HTMLElement>, keyof CommandPaletteProps | "groups" | "children" | "onselect" | "class"> & {
		groups: PaletteGroup[];
		context?: Snippet;
		onselect?: (item: PaletteItem, action?: PaletteAction) => void;
		class?: string;
	} = $props();

	const locale = brandLocale();

	let search = $state("");
	let highlighted = $state("");
	let actionsOpen = $state(false);
	let input: HTMLInputElement | null = $state(null);
	let actionsInput: HTMLInputElement | null = $state(null);
	let root: HTMLElement | null = $state(null);

	const t = $derived({
		title: labels?.title ?? brandkit_command_palette_title(),
		placeholder: placeholder ?? labels?.placeholder ?? brandkit_command_palette_placeholder(),
		suggestions: labels?.suggestions ?? brandkit_command_palette_suggestions(),
		nothingMatches: labels?.nothingMatches ?? ((query: string) => brandkit_command_palette_nothing_matches({ search: query })),
		open: labels?.open ?? brandkit_common_open(),
		actions: labels?.actions ?? brandkit_command_palette_actions(),
		searchActions: labels?.searchActions ?? brandkit_command_palette_search_actions(),
		actionsFor: labels?.actionsFor ?? ((title: string) => brandkit_command_palette_actions_for({ title })),
	});

	const items = $derived(groups.flatMap((g) => g.items));
	const current = $derived(items.find((i) => i.id === highlighted) ?? items[0]);
	const actions = $derived(current?.actions ?? []);

	function choose(item: PaletteItem, action?: PaletteAction) {
		(action ?? item).onSelect?.();
		onselect?.(item, action);
		actionsOpen = false;
		if (modal) open = false;
		const href = action ? action.href : item.href;
		if (href) location.assign(href);
	}

	function toggleActions() {
		if (!actions.length) return;
		actionsOpen = !actionsOpen;
		queueMicrotask(() => (actionsOpen ? actionsInput : input)?.focus());
	}

	function onWindowKey(event: KeyboardEvent) {
		if (!hotkey || event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
		const inside = root?.contains(document.activeElement);
		if (modal && !open) {
			event.preventDefault();
			open = true;
		} else if (open || inside) {
			event.preventDefault();
			toggleActions();
		}
	}

	function onPaletteKey(event: KeyboardEvent) {
		if (event.key === "Escape" && actionsOpen) {
			event.preventDefault();
			event.stopPropagation();
			actionsOpen = false;
			input?.focus();
		}
	}

	$effect(() => {
		if (!open) {
			search = "";
			actionsOpen = false;
		}
	});
</script>

<svelte:window onkeydown={onWindowKey} />

{#snippet keys(list: string[])}
	<span class="flex gap-1">{#each list as k, i (i)}<Kbd class="bg-foreground/8">{k}</Kbd>{/each}</span>
{/snippet}

{#snippet palette()}
	<Glass variant="smoke" data-slot="command-palette" class={cn("relative flex flex-col overflow-hidden rounded-overlay shadow-overlay", className)} {...rest}>
		<div bind:this={root} role="presentation" onkeydown={onPaletteKey}>
			<Command.Root
				label={t.title}
				bind:value={highlighted}
				filter={(_, query, keywords) => searchScore(keywords ?? [], query, locale)}
				loop
				class="flex flex-col"
			>
				<div class="flex h-14 items-center gap-3 px-6">
					<Command.Input bind:ref={input} bind:value={search} placeholder={t.placeholder} class="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
					{@render keys(["esc"])}
				</div>
				<Command.List tabindex={0} aria-label={t.suggestions} class="max-h-[22rem] overflow-y-auto border-t px-2 py-2 outline-none [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
					<Command.Viewport>
						<Command.Empty class="px-3 py-12 text-center text-sm text-muted-foreground">{t.nothingMatches(search)}</Command.Empty>
						{#each groups as group, i (i)}
							<Command.Group>
								<Command.GroupHeading class="px-3 pt-2 pb-2 text-xs font-medium text-muted-foreground">{group.heading}</Command.GroupHeading>
								<Command.GroupItems>
									{#each group.items as item (item.id)}
										<Command.Item
											value={item.id}
											keywords={[item.title, item.subtitle ?? "", item.kind ?? "", ...(item.keywords ?? [])]}
											onSelect={() => choose(item)}
										>
											{#snippet child({ props })}
												<ListRow {...props} href={item.href} class="group/item min-h-11 cursor-default rounded-card-inner px-3 py-2 text-sm outline-none data-selected:bg-foreground/8">
													{#snippet leading()}
														<span class="grid size-7 shrink-0 place-items-center rounded-control border text-muted-foreground transition-colors group-data-selected/item:border-primary/50 group-data-selected/item:text-brand-ink [&_svg]:size-4">
															{#if item.icon}<item.icon class="lucide" />{/if}
														</span>
													{/snippet}
													{#snippet title()}{item.title}{/snippet}
													{#snippet meta()}<span class="text-muted-foreground">{item.subtitle}</span>{/snippet}
													{#snippet actions()}
														<span class="flex items-center gap-3 text-xs text-muted-foreground">
															{#if item.shortcut}{@render keys(item.shortcut)}{/if}
															{#if item.kind}<span>{item.kind}</span>{/if}
														</span>
													{/snippet}
												</ListRow>
											{/snippet}
										</Command.Item>
									{/each}
								</Command.GroupItems>
							</Command.Group>
						{/each}
					</Command.Viewport>
				</Command.List>
			</Command.Root>

			<div class="flex h-11 items-center gap-3 border-t px-4 text-xs">
				<span class="min-w-0 flex-1 truncate text-muted-foreground">{@render context?.()}</span>
				{#if current}
					<button type="button" onclick={() => choose(current)} class="ms-auto flex shrink-0 items-center gap-2 rounded-control px-2 py-1 font-medium transition-colors outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50">
						{current.primary ?? t.open}<Kbd class="bg-foreground/8"><CornerDownLeft class="lucide" /></Kbd>
					</button>
				{/if}
				{#if actions.length}
					<span aria-hidden="true" class="h-4 w-px shrink-0 bg-border"></span>
					<button type="button" aria-expanded={actionsOpen} onclick={toggleActions} class="flex shrink-0 items-center gap-2 rounded-control px-2 py-1 text-muted-foreground transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:text-foreground">
						{t.actions}{@render keys(["⌘", "K"])}
					</button>
				{/if}
			</div>

			{#if actionsOpen && current}
				<Glass variant="smoke" class="absolute end-3 bottom-13 w-72 overflow-hidden rounded-overlay shadow-overlay">
					<Command.Root label={t.actionsFor(current.title)} loop filter={(value, query) => searchScore([value], query, locale)}>
						<Command.List class="p-2">
							<p class="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{current.title}</p>
							{#each actions as action, i (i)}
								<Command.Item value={action.label} onSelect={() => choose(current, action)} class="flex h-9 cursor-default items-center gap-3 rounded-card-inner px-3 text-sm outline-none data-selected:bg-foreground/8 [&_svg]:size-4 [&_svg]:text-muted-foreground">
									{#if action.icon}<action.icon class="lucide" />{/if}
									<span class="truncate">{action.label}</span>
									{#if action.shortcut}<span class="ms-auto">{@render keys(action.shortcut)}</span>{/if}
								</Command.Item>
							{/each}
						</Command.List>
						<Command.Input bind:ref={actionsInput} placeholder={t.searchActions} class="h-10 w-full border-t bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground" />
					</Command.Root>
				</Glass>
			{/if}
		</div>
	</Glass>
{/snippet}

{#if modal}
	<Dialog.Root bind:open>
		<Dialog.Portal>
			<Dialog.Overlay class="fixed inset-0 z-50 bg-background/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
			<Dialog.Content
				onEscapeKeydown={(e) => {
					if (actionsOpen) e.preventDefault();
				}}
				class="fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
			>
				<Dialog.Title class="sr-only">{t.title}</Dialog.Title>
				{@render palette()}
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>
{:else}
	{@render palette()}
{/if}
