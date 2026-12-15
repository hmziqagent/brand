<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Marker from "$brand/components/marker.svelte";
	import type { TopicChipsProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_topics_group } from "$paraglide/messages/brandkit_kit_topics_group.js";

	let {
		items,
		value = $bindable(),
		onChange,
		tone,
		itemText,
		labels,
		class: className,
		...rest
	}: TopicChipsProps & Omit<HTMLAttributes<HTMLDivElement>, keyof TopicChipsProps | "class"> & { onChange?: (value: string) => void; class?: string } = $props();

	const group = $derived(labels?.group ?? brandkit_kit_topics_group());
</script>

<div {...rest} data-slot="topic-chips" role="group" aria-label={group} class={cn("flex flex-wrap gap-2", className)}>
	{#each items as t, ti (ti)}
		{@const c = tone?.(t)}
		<button
			type="button"
			aria-pressed={value === t}
			data-topic-chip
			data-value={t}
			onclick={() => onChange?.(t)}
			class="inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-foreground aria-pressed:text-foreground"
		>
			{#if c}<Marker class="size-1.75 border-[1.5px]" style={{ color: `var(--${c})` }} />{/if}
			{itemText ? itemText(t) : t}
		</button>
	{/each}
</div>
