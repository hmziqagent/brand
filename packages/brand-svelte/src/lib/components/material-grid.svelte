<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { MaterialGridProps } from "@hmziqrs/brand-core/props";
	import { isDark, onThemeChange } from "@hmziqrs/brand-core/motion/canvas";
	import { mountHoverGrid } from "@hmziqrs/brand-core/motion/hover-grid";
	import ShaderMaterial from "./shader-material.svelte";

	let {
		preset = "oxide-bloom",
		presetLight = "copper-sweep",
		live = true,
		veil = 0.8,
		veilLight = 0.95,
		stain = "--teal",
		stainLight = "--brand",
		cell = 56,
		class: className,
		...rest
	}: MaterialGridProps & { class?: string } = $props();

	let root: HTMLDivElement | undefined = $state();
	let grid: HTMLDivElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let dark = $state(true);

	$effect(() => {
		if (!root) return;
		const el = root;
		const read = () => (dark = isDark(el));
		read();
		return onThemeChange(read);
	});

	$effect(() => {
		if (!grid || !canvas) return;
		return mountHoverGrid(grid, canvas, { mode: "reveal", cell, veil: dark ? veil : veilLight, stain: dark ? stain : stainLight, gap: 0, line: "--border" });
	});
</script>

<div bind:this={root} data-slot="material-grid" class={cn("absolute inset-0 isolate overflow-hidden", className)} {...rest}>
	<ShaderMaterial preset={dark ? preset : presetLight} rendering={live ? "live" : "image"} animated={live} controls={false} loading="eager" class="absolute inset-0 -z-20 h-full w-full" />
	<div bind:this={grid} aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
		<canvas bind:this={canvas} class="absolute inset-0 h-full w-full"></canvas>
	</div>
</div>
