<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import { familyMaterial } from "@hmziqrs/brand-core/site";
	import { brandSite } from "$brand/site.js";
	import { MARK_CLASS, ingotStyle, logoDefaults, logoMotion, paint, surfaceStyle, wearsMaterial } from "@hmziqrs/brand-core/logo";
	import type { MarkProps } from "@hmziqrs/brand-core/props";
	import { shaderPosters } from "@hmziqrs/brand-core/shaders/posters";
	import { letterStyle } from "./logo-style.js";
	import LogoLetters from "./logo-letters.svelte";
	import LogoSquare from "./logo-square.svelte";
	import "@hmziqrs/brand-core/logo.css";

	let {
		symbol,
		size = 20,
		material,
		look,
		paused = false,
		class: className,
		style,
		...rest
	}: MarkProps & { class?: string; style?: Record<string, string> } & Record<string, unknown> = $props();

	const l = $derived(look ? { ...logoDefaults, ...look } : undefined);
	const resolvedMaterial = $derived(material === undefined ? familyMaterial(symbol, brandSite().family.sites) : material);
	const ingotSrc = $derived(resolvedMaterial ? shaderPosters[resolvedMaterial]?.src : undefined);
	const ingot = $derived(!l && resolvedMaterial && ingotSrc ? ingotStyle(resolvedMaterial, ingotSrc, size) : undefined);
	const motion = $derived(l ? logoMotion(l, [...symbol].length) : undefined);
	const styles = $derived(
		l && motion
			? { ...letterStyle(l), color: paint(l.symbol), ...surfaceStyle(l, l.tile, "mark", shaderPosters[l.material]?.src), borderRadius: `${l.corner}%`, "--logo-color": paint(l.symbol), ...motion.vars, ...style }
			: style,
	);
</script>

{#if !l}
	<span
		data-slot="mark"
		data-material={ingot ? resolvedMaterial : undefined}
		aria-hidden="true"
		style={styleText({ fontSize: `${size}px`, ...ingot, ...style })}
		class={cn(
			MARK_CLASS,
			!ingot && "bg-foreground text-background",
			className,
		)}
		{...rest}
	>
		<span class="inline-flex items-baseline text-[0.42em]">{symbol}<i class="ms-[0.07em] inline-block size-[0.3em] bg-mark-square" ></i></span>
	</span>
{:else}
	<span
		data-slot="mark"
		data-look=""
		data-paused={paused || undefined}
		data-surface-move={l.surfaceMove === "breathe" || l.surfaceMove === "drift" ? l.surfaceMove : undefined}
		aria-hidden="true"
		style={styleText({ fontSize: `${size}px`, ...styles })}
		class={cn("relative inline-grid size-[1em] shrink-0 place-items-center overflow-hidden leading-none", className)}
		{...rest}
	>
		{#if motion?.css}{@html `<style>${motion.css}</style>`}{/if}
		<span class="inline-flex items-baseline" style={styleText({ fontSize: `${l.symbolSize}em` })}>
			<LogoLetters text={symbol} look={l} perLetter={motion?.perLetter} />
			<LogoSquare look={l} size={l.markSize} color={l.markSquare} />
		</span>
		{#if (l.tile !== "none" || wearsMaterial(l, "mark")) && l.surfaceMove === "shimmer"}<span data-part="sheen" aria-hidden="true" ></span>{/if}
	</span>
{/if}
