<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { mountDitherName } from "@hmziqrs/brand-core/motion/dither-name";
	import type { DitherNameProps } from "@hmziqrs/brand-core/props";

	let {
		name,
		block = 6,
		animate = false,
		hover = false,
		class: className,
		...rest
	}: DitherNameProps & { class?: string } = $props();

	let host: HTMLDivElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let height = $state(0);

	$effect(() => {
		if (!host || !canvas) return;
		return mountDitherName(host, canvas, { name, block, animate, hover, onHeight: (h) => (height = h) });
	});
</script>

<div bind:this={host} data-slot="dither-name" class={cn("relative w-full", className)} style:height={height ? `${height}px` : undefined} style:aspect-ratio={height ? undefined : "10 / 3"} {...rest}>
	<span class="sr-only">{name}</span>
	<canvas bind:this={canvas} aria-hidden="true" class="absolute inset-0 h-full w-full"></canvas>
</div>
