<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, styleText } from "$brand/brand-utils.js";
	import { arcs, hash, ringMoves, ringPresets, rng } from "@hmziqrs/brand-core/motion/rings";
	import type { RingsProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_rings_label } from "$paraglide/messages/brandkit_kit_rings_label.js";
	import RingCircles from "./ring-circles.svelte";
	import "@hmziqrs/brand-core/rings.css";

	let {
		seed,
		label,
		labels,
		motion = "still",
		paused,
		thin = false,
		tall = false,
		speed = 1,
		class: className,
		style,
		...rest
	}: RingsProps & Omit<HTMLAttributes<SVGSVGElement>, keyof RingsProps | "style"> & {
		style?: Record<string, string>;
		class?: string;
	} = $props();

	const ariaLabel = $derived(label ?? labels?.label ?? brandkit_kit_rings_label());

	const list = $derived.by(() => {
		const random = rng(hash(seed) + 7);
		const accent = 3 + Math.floor(random() * 3);
		return arcs(random, { cx: 440, cy: 225, radii: Array.from({ length: 11 }, (_, i) => 34 + i * 34), accent, accentGap: 0.52, gap: [0.06, 0.3] });
	});
	const { moves, css } = $derived(ringMoves(typeof motion === "string" ? ringPresets[motion] : motion, list, seed));
	const center = $derived({ "--cx": "440px", "--cy": tall ? "376px" : "225px", "--ring-speed": `${speed}` });
</script>

<svg data-slot="rings" data-paused={paused || undefined} viewBox={tall ? "0 -151 520 752" : "0 0 520 440"} role="img" aria-label={ariaLabel} class={cn("h-auto w-full", className)} style={styleText({ ...center, ...style })} {...rest}>
	{#if css}{@html `<style>${css}</style>`}{/if}
	<RingCircles list={list} cx={440} cy={225} color="var(--primary)" width={thin ? [1.25, 1.25] : [1.25, 3]} dot={thin ? 5 : 7} moves={moves} />
</svg>
