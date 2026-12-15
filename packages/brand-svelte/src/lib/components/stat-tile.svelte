<script lang="ts">
	import "@fontsource/doto/600.css";
	import { cn } from "$brand/brand-utils.js";
	import type { StatTileProps } from "@hmziqrs/brand-core/props";
	import CornerRings from "./corner-rings.svelte";

	let {
		value,
		label,
		detail,
		tone = "outline",
		digits = "sans",
		accent = false,
		rings,
		class: className,
		...rest
	}: StatTileProps & { class?: string } = $props();

	const oxide = $derived(tone === "oxide");
	const dot = $derived(digits === "dot");
</script>

<article
	data-slot="stat-tile"
	data-tone={tone}
	class={cn(
		"relative isolate flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-card p-6",
		dot ? "min-h-[12rem] sm:min-h-[15rem] sm:gap-8 sm:p-8" : "min-h-40 sm:min-h-52 sm:p-8",
		oxide ? "band-brand" : "ring-1 ring-foreground/10",
		className,
	)} {...rest}>
	{#if oxide && rings}<CornerRings seed={rings} color="var(--on-brand)" class="pointer-events-none -z-10 w-1/2 opacity-60 [&_circle]:[stroke-width:0.5]" />{/if}
	<p
		data-display={accent || undefined}
		class={cn(
			dot ? "[font-family:Doto,Noto_Sans_Arabic_Variable,ui-monospace,monospace] text-figure font-semibold" : "text-figure font-medium",
			!oxide && (accent ? "text-brand-ink" : dot && "text-foreground"),
			"[overflow-wrap:anywhere]",
		)}
	>{value}</p>
	<div class="flex min-w-0 flex-col gap-1">
		<p class={cn("text-sm", detail ? "font-medium" : !oxide && "text-foreground/85", "[overflow-wrap:anywhere]")}>{label}</p>
		{#if detail}<p class={cn("text-sm", oxide ? "opacity-85" : "text-muted-foreground")}>{detail}</p>{/if}
	</div>
</article>
