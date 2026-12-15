<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { mountVoxelField } from "@hmziqrs/brand-core/motion/voxel-field";
	import type { VoxelFieldProps } from "@hmziqrs/brand-core/props";

	let {
		size = 22,
		reach = 115,
		lift = 58,
		quiet = false,
		class: className,
		...rest
	}: VoxelFieldProps & { class?: string } = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (!canvas) return;
		return mountVoxelField(canvas, { size, reach, lift, quiet });
	});
</script>

<div data-slot="voxel-field" aria-hidden="true" class={cn("absolute inset-0", className)} {...rest}>
	<canvas bind:this={canvas} class="absolute inset-0 h-full w-full"></canvas>
</div>
