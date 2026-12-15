<script lang="ts">
	import { brandkit_kit_carousel_next_slide } from "$paraglide/messages/brandkit_kit_carousel_next_slide.js";
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { Button, type Props } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { getEmblaContext } from "./context.js";
	import type { WithoutChildren } from "bits-ui";

	let {
		ref = $bindable(null),
		class: className,
		variant = "outline",
		size = "icon-sm",
		labels,
		...restProps
	}: WithoutChildren<Props> & { labels?: Partial<{ nextSlide: string }> } = $props();

	const emblaCtx = getEmblaContext("<Carousel.Next/>");
</script>

<Button
	data-slot="carousel-next"
	{variant}
	{size}
	aria-disabled={!emblaCtx.canScrollNext}
	disabled={!emblaCtx.canScrollNext}
	class={cn(
		"rounded-full absolute touch-manipulation",
		emblaCtx.orientation === "horizontal"
			? "inset-y-0 -end-12 my-auto"
			: "start-1/2 -bottom-12 -translate-x-1/2 rotate-90",
		className
	)}
	onclick={emblaCtx.scrollNext}
	onkeydown={emblaCtx.handleKeyDown}
	bind:ref
	{...restProps}
>
	<ChevronRightIcon class="lucide cn-rtl-flip" />
	<span class="sr-only">{labels?.nextSlide ?? brandkit_kit_carousel_next_slide()}</span>
</Button>
