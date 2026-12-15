<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { SummaryBoxProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_summary_box_label } from "$paraglide/messages/brandkit_kit_summary_box_label.js";
	import Marker from "$brand/components/marker.svelte";
	import type { Snippet } from "svelte";

	let { label, labels, children, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & SummaryBoxProps & { children: Snippet; class?: string } = $props();

	const text = $derived(label ?? labels?.label ?? brandkit_kit_summary_box_label());
</script>

<div {...rest} data-slot="summary-box" class={cn("rounded-card border border-primary/45 px-6 py-6", className)}>
	<p class={cn("mb-2 flex items-center gap-2", type.label)}>
		<Marker />
		{text}
	</p>
	<div class="text-body">{@render children()}</div>
</div>
