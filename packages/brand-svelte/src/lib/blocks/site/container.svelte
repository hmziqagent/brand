<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import { container as widths } from "@hmziqrs/brand-core/recipes";
	import type { ContainerProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		size = "default",
		width,
		class: className,
		style,
		"data-slot": slot = "container",
		children,
		...rest
	}: ContainerProps &
		Omit<HTMLAttributes<HTMLDivElement>, keyof ContainerProps | "style"> & {
			class?: string;
			style?: Record<string, string> | string | null;
			"data-slot"?: string;
			children?: import("svelte").Snippet;
		} = $props();

</script>

<div data-slot={slot} class={cn("mx-auto w-full px-6", widths[width ?? size], className)} style={styleText(style)} {...rest}>
	{@render children?.()}
</div>
