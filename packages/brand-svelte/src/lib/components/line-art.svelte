<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";
	import { followLineArt, lineArt, lineArtStroke } from "@hmziqrs/brand-core/motion/line-art";
	import type { LineArtProps } from "@hmziqrs/brand-core/props";

	let {
		kind,
		fit = false,
		held = false,
		class: className,
		...rest
	}: LineArtProps & { class?: string } = $props();

	let svg: SVGSVGElement | undefined = $state();
	let x = $state(0.5);
	let y = $state(0.5);
	let on = $state(false);
	let still = $state(false);

	const shapes = $derived(lineArt(kind, { x, y, on: on || held, still }));
	const stroke = $derived(lineArtStroke(kind));

	$effect(() => {
		if (!svg) return;
		still = reducedMotion();
		return followLineArt(
			svg,
			(px, py, hit) => {
				x = px;
				y = py;
				on = hit;
			},
			{ fit },
		);
	});
</script>

<svg bind:this={svg} data-slot="line-art" data-kind={kind} viewBox="0 0 320 200" class={cn("absolute inset-0 h-full w-full", className)} aria-hidden="true" fill="none" {...stroke} {...rest}>
	{#each shapes as s, i (i)}
		<svelte:element this={s.tag} xmlns="http://www.w3.org/2000/svg" {...s.attrs} class={s.class} style={s.style} />
	{/each}
</svg>
