<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { GlassProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import "@hmziqrs/brand-core/glass.css";

	let {
		variant = "frost",
		grain = false,
		as = "div",
		class: className,
		children,
		...rest
	}: GlassProps & { class?: string; children?: Snippet } & Record<string, unknown> = $props();
</script>

<svelte:element this={as} data-slot="glass" data-glass={variant} data-grain={grain || undefined} class={cn(className)} {...rest}>
	{@render children?.()}
</svelte:element>
