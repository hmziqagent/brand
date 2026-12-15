<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { mountDiagonalHatch, type HatchOptions } from "@hmziqrs/brand-core/motion/diagonal-hatch";
	import type { DiagonalHatchProps } from "@hmziqrs/brand-core/props";

	let {
		variant = "corner",
		spacing = 9,
		angle = -38,
		reach,
		bend,
		class: className,
		...rest
	}: DiagonalHatchProps & { class?: string } = $props();

	const frame = $derived(variant === "frame");
	const corners = $derived<NonNullable<HatchOptions["from"]>[]>(frame ? ["top-right", "bottom-left"] : ["top-right"]);
	const options = $derived({ spacing, angle, reach: reach ?? (frame ? 200 : 190), bend: bend ?? (frame ? 0.4 : 0.38) });

	function hatch(canvas: HTMLCanvasElement, params: HatchOptions) {
		let destroy = mountDiagonalHatch(canvas, params);
		return {
			update(next: HatchOptions) {
				destroy();
				destroy = mountDiagonalHatch(canvas, next);
			},
			destroy: () => destroy(),
		};
	}
</script>

<div
	data-slot="diagonal-hatch"
	data-variant={variant}
	aria-hidden="true"
	class={cn(
		"absolute inset-0 overflow-hidden opacity-75",
		frame ? "[mask-image:radial-gradient(ellipse_44%_50%_at_50%_50%,transparent_42%,black_100%)]" : "[mask-image:linear-gradient(to_right,transparent_0%,rgb(0_0_0/0.15)_35%,black_80%)] rtl:[mask-image:linear-gradient(to_left,transparent_0%,rgb(0_0_0/0.15)_35%,black_80%)]",
		className,
	)} {...rest}>
	{#each corners as from (from)}
		<div class="absolute inset-0"><canvas use:hatch={{ ...options, from }} class="absolute inset-0 h-full w-full"></canvas></div>
	{/each}
</div>
