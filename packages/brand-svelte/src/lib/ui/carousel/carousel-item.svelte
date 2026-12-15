<script lang="ts">
	import { brandkit_kit_carousel_slide } from "$paraglide/messages/brandkit_kit_carousel_slide.js";
	import { cn, type WithElementRef } from "$brand/brand-utils.js";
	import { getEmblaContext } from "./context.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & { labels?: Partial<{ slide: string }> } = $props();

	const emblaCtx = getEmblaContext("<Carousel.Item/>");
</script>

<div
	bind:this={ref}
	data-slot="carousel-item"
	role="group"
	aria-roledescription={labels?.slide ?? brandkit_kit_carousel_slide()}
	class={cn(
		"min-w-0 shrink-0 grow-0 basis-full",
		emblaCtx.orientation === "horizontal" ? "ps-4" : "pt-4",
		className
	)}
	data-embla-slide=""
	{...restProps}
>
	{@render children?.()}
</div>
