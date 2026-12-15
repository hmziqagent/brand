<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import { softTone } from "@hmziqrs/brand-core/tones";
	import type { IconTileProps } from "@hmziqrs/brand-core/props";

	let {
		tone,
		class: className,
		style,
		children,
		...rest
	}: IconTileProps & {
		class?: string;
		style?: Record<string, string>;
		children?: import("svelte").Snippet;
	} & Record<string, unknown> = $props();
</script>

<div data-slot="icon-tile" aria-hidden="true" class={cn("flex size-9 shrink-0 items-center justify-center rounded-control [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5", tone ? softTone[tone] : "border text-brand-ink", className)} style={styleText(style)} {...rest}>
	{@render children?.()}
</div>
