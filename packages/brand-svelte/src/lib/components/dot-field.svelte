<script lang="ts">
	import type { DotFieldProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { mountDotField } from "@hmziqrs/brand-core/motion/dot-field";

	let {
		gap = 22,
		reach = 140,
		class: className,
		...rest
	}: DotFieldProps & { class?: string } = $props();

	let host: HTMLDivElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (!host || !canvas) return;
		return mountDotField(host, canvas, { gap, reach });
	});
</script>

<div bind:this={host} data-slot="dot-field" aria-hidden="true" class={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden text-foreground", className)} {...rest}>
	<canvas bind:this={canvas} class="h-full w-full"></canvas>
</div>
