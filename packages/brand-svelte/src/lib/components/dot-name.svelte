<script lang="ts">
	import type { DotNameProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { dotNameGrid, mountDotName } from "@hmziqrs/brand-core/motion/dot-name";

	let {
		word,
		label,
		class: className,
		...rest
	}: DotNameProps & { class?: string } = $props();

	const grid = $derived(dotNameGrid(word));

	let canvas: HTMLCanvasElement | undefined = $state();
	let ink: HTMLSpanElement | undefined = $state();
	let accent: HTMLSpanElement | undefined = $state();

	$effect(() => {
		if (!canvas || !ink || !accent) return;
		return mountDotName(canvas, { word, ink, accent });
	});
</script>

<span data-slot="dot-name" data-display class={cn("relative block", className)} role="img" aria-label={label ?? word} {...rest}>
	<canvas bind:this={canvas} class="block h-auto w-full" style:aspect-ratio="{grid.cols} / {grid.rows}"></canvas>
	<span bind:this={ink} class="hidden text-foreground"></span>
	<span bind:this={accent} class="hidden text-brand-ink"></span>
</span>
