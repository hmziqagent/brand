<script lang="ts">
	import { brandkit_kit_carousel_role } from "$paraglide/messages/brandkit_kit_carousel_role.js";
	import { untrack } from "svelte";
	import { cn, type WithElementRef } from "$brand/brand-utils.js";
	import {
		type CarouselAPI,
		type CarouselProps,
		type EmblaContext,
		setEmblaContext,
	} from "./context.js";

	let {
		ref = $bindable(null),
		opts = {},
		plugins = [],
		setApi = () => {},
		orientation = "horizontal",
		class: className,
		labels,
		children,
		...restProps
	}: WithElementRef<CarouselProps> & { labels?: Partial<{ carousel: string }> } = $props();

	let carouselState = $state<EmblaContext>(untrack(() => ({
		api: undefined,
		scrollPrev,
		scrollNext,
		orientation,
		canScrollNext: false,
		canScrollPrev: false,
		handleKeyDown,
		options: opts,
		plugins,
		onInit,
		scrollSnaps: [],
		selectedIndex: 0,
		scrollTo,
	})));

	setEmblaContext(carouselState);

	function scrollPrev() {
		carouselState.api?.scrollPrev();
	}

	function scrollNext() {
		carouselState.api?.scrollNext();
	}

	function scrollTo(index: number, jump?: boolean) {
		carouselState.api?.scrollTo(index, jump);
	}

	function onSelect() {
		if (!carouselState.api) return;
		carouselState.selectedIndex = carouselState.api.selectedScrollSnap();
		carouselState.canScrollNext = carouselState.api.canScrollNext();
		carouselState.canScrollPrev = carouselState.api.canScrollPrev();
	}

	function handleKeyDown(e: KeyboardEvent) {
		const rtl = ref ? getComputedStyle(ref).direction === "rtl" : false;
		const back = rtl ? "ArrowRight" : "ArrowLeft";
		const forward = rtl ? "ArrowLeft" : "ArrowRight";
		if (e.key === back) {
			e.preventDefault();
			scrollPrev();
		} else if (e.key === forward) {
			e.preventDefault();
			scrollNext();
		}
	}

	function onInit(event: CustomEvent<CarouselAPI>) {
		carouselState.api = event.detail;
		setApi(carouselState.api);

		carouselState.scrollSnaps = carouselState.api.scrollSnapList();
		carouselState.api.on("select", onSelect);
		onSelect();
	}

	$effect(() => {
		return () => {
			carouselState.api?.off("select", onSelect);
		};
	});
</script>

<div
	bind:this={ref}
	data-slot="carousel"
	class={cn("relative", className)}
	role="region"
	aria-roledescription={labels?.carousel ?? brandkit_kit_carousel_role()}
	{...restProps}
>
	{@render children?.()}
</div>
