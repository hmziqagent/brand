<script lang="ts">
	import { Button, type ButtonProps } from "$brand/ui/button/index.js";
	import type { Snippet } from "svelte";

	type IconButtonSize = "icon" | "icon-xs" | "icon-sm" | "icon-lg";

	let {
		label,
		size = "icon",
		ref = $bindable(null),
		children,
		...restProps
	}: Omit<ButtonProps, "size" | "children"> & {
		label: string;
		size?: IconButtonSize;
		children?: Snippet;
	} = $props();
</script>

<Button bind:ref {size} aria-label={label} {...restProps} data-slot="icon-button">
	{@render children?.()}
</Button>
