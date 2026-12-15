<script lang="ts">
	import { slug } from "@hmziqrs/brand-core/scroll-spy";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { SectionProps } from "@hmziqrs/brand-core/props";
	import BandArcs from "$brand/components/band-arcs.svelte";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import Container from "./container.svelte";

	let {
		width = "wide",
		band,
		title,
		accent,
		lede,
		layout = "split",
		more,
		rule = false,
		id,
		"aria-labelledby": labelledBy,
		"data-slot": slot = "section",
		aside,
		class: className,
		children,
		...rest
	}: SectionProps & {
		id?: string | null;
		"aria-labelledby"?: string | null;
		"data-slot"?: string;
		aside?: Snippet;
		class?: string;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLElement>, keyof SectionProps | "class" | "id" | "aria-labelledby" | "data-slot"> = $props();

	const headId = $derived(title ? (id ? `${id}-title` : slug(title)) : undefined);
	const labelled = $derived(labelledBy ?? headId);
	const brandBand = $derived(band === "brand" || band === "orange");
</script>

<section
	data-slot={slot}
	data-band={band}
	{id}
	aria-labelledby={labelled}
	class={cn(brandBand && "band-brand relative overflow-hidden py-16 md:py-24", band === "gray" && "band-gray py-16 md:py-24", className)}
	{...rest}
>
	{#if brandBand}<BandArcs />{/if}
	<Container size={width === "narrow" ? "narrow" : "wide"} class={cn(brandBand && "relative")}>
		<div class={cn("flex flex-col gap-12", rule && "border-t pt-12")}>
			{#if title}
				<SectionHead id={headId} {title} {accent} {lede} {layout} {more} {aside} />
			{:else if aside}
				<div class="min-w-0">{@render aside()}</div>
			{/if}
			{@render children?.()}
		</div>
	</Container>
</section>
