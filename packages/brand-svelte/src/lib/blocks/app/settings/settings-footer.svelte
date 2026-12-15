<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { SettingsFooterProps } from "@hmziqrs/brand-core/props";

	let {
		tone = "default",
		status,
		actions,
		children,
		class: className,
		...rest
	}: SettingsFooterProps &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			status?: Snippet;
			actions?: Snippet;
			children?: Snippet;
			class?: string;
		} = $props();
</script>

<div
	data-slot="settings-footer"
	class={cn(
		"border-t border-border px-4 py-4 sm:px-6",
		tone === "destructive" && "border-destructive/40",
		className,
	)}
	{...rest}
>
	{@render children?.()}
	{#if status || actions}
		<div class={cn("flex flex-col gap-3 sm:flex-row sm:items-center", status ? "sm:justify-between" : "sm:justify-end")}>
			{#if status}
				<p class="flex min-h-6 items-center gap-2 text-sm text-muted-foreground">
					{@render status()}
				</p>
			{/if}
			{#if actions}
				<div class="flex flex-wrap items-center gap-2 sm:justify-end">
					{@render actions()}
				</div>
			{/if}
		</div>
	{/if}
</div>
