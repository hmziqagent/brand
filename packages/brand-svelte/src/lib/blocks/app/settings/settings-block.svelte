<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { SettingsBlockProps } from "@hmziqrs/brand-core/props";

	let {
		tone = "default",
		children,
		class: className,
		...rest
	}: SettingsBlockProps &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			children?: Snippet;
			class?: string;
		} = $props();
</script>

<div
	data-slot="settings-block"
	class={cn("rounded-card border border-border", tone === "destructive" && "border-destructive/40", className)}
	{...rest}
>
	{@render children?.()}
</div>
