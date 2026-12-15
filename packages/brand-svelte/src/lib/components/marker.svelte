<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import type { MarkerProps } from "@hmziqrs/brand-core/props";

	let {
		filled = false,
		class: className,
		style,
		...rest
	}: MarkerProps & { class?: string; style?: Record<string, string> } & Record<string, unknown> = $props();
</script>

<i data-slot="marker" aria-hidden="true" class={cn("inline-block size-2.25 shrink-0 rounded-full border-[1.75px] border-current", filled && "bg-current", className)} style={styleText(style)} {...rest} ></i>
