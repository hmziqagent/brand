<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_donate_search_label } from "$paraglide/messages/brandkit_donate_search_label.js";
	import { brandkit_donate_search_placeholder } from "$paraglide/messages/brandkit_donate_search_placeholder.js";
	import Search from "@lucide/svelte/icons/search";
	import { Input } from "$brand/ui/input/index.js";

	let {
		value = $bindable(""),
		class: className,
		labels,
	}: { value?: string; class?: string; labels?: Partial<{ placeholder: string; label: string }> } = $props();

	const placeholder = $derived(labels?.placeholder ?? brandkit_donate_search_placeholder());
	const label = $derived(labels?.label ?? brandkit_donate_search_label());
</script>

<div data-slot="donate-search" class={cn("relative", className)}>
	<Search class="lucide pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
	<Input bind:value type="search" {placeholder} aria-label={label} class="h-10 ps-8 shadow-none dark:bg-transparent" />
</div>
