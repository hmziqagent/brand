<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import Search from "@lucide/svelte/icons/search";
	import { cn } from "$brand/brand-utils.js";
	import type { DocsSearchProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_docs_search } from "$paraglide/messages/brandkit_kit_docs_search.js";

	let {
		label,
		labels,
		hotkey = true,
		value = $bindable(""),
		onChange,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsSearchProps & { value?: string; onChange?: (value: string) => void; class?: string } = $props();

	const text = $derived(label ?? labels?.search ?? brandkit_kit_docs_search());

	let field = $state<HTMLInputElement>();

	function input(event: Event) {
		value = (event.currentTarget as HTMLInputElement).value;
		onChange?.(value);
	}

	function onWindowKey(event: KeyboardEvent) {
		if (!hotkey || event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		field?.focus();
	}
</script>

<svelte:window onkeydown={onWindowKey} />

<div {...rest} data-slot="docs-search" class={cn("flex h-9 min-w-56 items-center gap-2 rounded-control border border-input pe-2 ps-3 text-sm transition-colors focus-within:border-foreground/30", className)}>
	<Search class="lucide size-3.75 shrink-0 text-muted-foreground" />
	<input bind:this={field} type="search" aria-label={text} placeholder={text} {value} oninput={input} class="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground" />
	{#if hotkey}<kbd class="ms-auto hidden h-5 shrink-0 items-center rounded-control border px-2 py-0 font-sans text-xs text-muted-foreground lg:inline-flex">⌘K</kbd>{/if}
</div>
