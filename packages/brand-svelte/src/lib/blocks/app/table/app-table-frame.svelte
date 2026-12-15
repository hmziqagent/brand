<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { AppTableFrameProps } from "@hmziqrs/brand-core/props";

	let {
		stickyFirstColumn = false,
		class: className,
		children,
		...rest
	}: AppTableFrameProps & {
		class?: string;
		children?: import("svelte").Snippet;
	} & Record<string, unknown> = $props();
</script>

<div
	data-slot="app-table-frame"
	class={cn(
		"overflow-hidden rounded-card border border-border",
		stickyFirstColumn &&
			cn(
				"[&_[data-slot=table]_tr>:first-child]:sticky",
				"[&_[data-slot=table]_tr>:first-child]:start-0",
				"[&_[data-slot=table]_tr>:first-child]:z-10",
				"[&_[data-slot=table]_tr>:first-child]:bg-background",
				"[&_[data-slot=table]_tr>:first-child]:max-sm:min-w-0",
				"[&_[data-slot=table]_tr>:first-child]:max-sm:max-w-52",
				"[&_[data-slot=table]_tr[data-state=selected]>:first-child]:bg-muted!",
				"[&_[data-slot=table]_tbody_tr:hover>td:first-child]:bg-muted/50",
			),
		className,
	)}
	{...rest}
>
	{@render children?.()}
</div>
