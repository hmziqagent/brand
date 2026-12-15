<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import type { BrandIconProps } from "@hmziqrs/brand-core/props";

	let {
		icon,
		label,
		class: className,
		style,
		...rest
	}: BrandIconProps & {
		class?: string;
		style?: Record<string, string>;
	} & Record<string, unknown> = $props();

	const logoSize = "size-glyph shrink-0";
</script>

<svg
	data-slot="brand-icon"
	viewBox="0 0 24 24"
	fill="currentColor"
	role={label ? "img" : undefined}
	aria-hidden={label ? undefined : true}
	aria-label={label}
	class={cn(logoSize, className)}
	style={styleText(style)}
	{...rest}
>
	<path d={icon.path} />
</svg>
