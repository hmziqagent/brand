<script lang="ts">
	import { brandkit_kit_breadcrumb_label } from "$paraglide/messages/brandkit_kit_breadcrumb_label.js";
	import type { WithElementRef } from "$brand/brand-utils.js";
	import { cn } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLElement>> & { labels?: Partial<{ label: string }> } = $props();
</script>

<nav
	bind:this={ref}
	data-slot="breadcrumb"
	aria-label={labels?.label ?? brandkit_kit_breadcrumb_label()}
	class={cn(className)}
	{...restProps}
>
	{@render children?.()}
</nav>
