<script lang="ts">
	import { brandkit_kit_spinner_label } from "$paraglide/messages/brandkit_kit_spinner_label.js";
	import Loader2Icon from '@lucide/svelte/icons/loader-2';
	import { cn } from "$brand/brand-utils.js";
	import type { SVGAttributes } from "svelte/elements";

	let {
		class: className,
		role = "status",
		name,
		color,
		stroke,
		className: legacyClassName,
		"aria-label": ariaLabel,
		labels,
		...restProps
	}: SVGAttributes<SVGSVGElement> & { labels?: Partial<{ label: string }> } = $props();
</script>

<Loader2Icon {role} {...name != null ? { name } : {}} {...color != null ? { color } : {}} {...stroke != null ? { stroke } : {}} {...legacyClassName != null ? { className: legacyClassName } : {}} aria-label={ariaLabel ?? labels?.label ?? brandkit_kit_spinner_label()} class={cn("lucide size-4 animate-spin motion-reduce:animate-none", className)} {...restProps} data-slot="spinner"/>
