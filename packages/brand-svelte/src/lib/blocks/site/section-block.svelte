<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { slug } from "@hmziqrs/brand-core/scroll-spy";
	import type { SectionBlockProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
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
		pad = "section",
		id,
		head,
		"data-slot": slot = "section-block",
		"aria-labelledby": labelledBy,
		class: className,
		children,
		...rest
	}: SectionBlockProps & {
		head?: Snippet;
		"data-slot"?: string;
		"aria-labelledby"?: string | null;
		class?: string;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLElement>, keyof SectionBlockProps | "class" | "aria-labelledby" | "data-slot"> = $props();

	const headId = $derived(title ? (id ? `${id}-title` : slug(title)) : undefined);
	const labelled = $derived(labelledBy ?? (head ? undefined : headId));
	const brandBand = $derived(band === "brand" || band === "orange");
</script>

<section
	{...rest}
	{id}
	data-slot={slot}
	data-band={band}
	aria-labelledby={labelled}
	class={cn(
		brandBand && "band-brand relative overflow-hidden py-16 md:py-24",
		band === "gray" && "band-gray py-16 md:py-24",
		!band && pad === "section" && "py-24 sm:py-32",
		className,
	)}
>
	{#if brandBand}<BandArcs />{/if}
	<Container size={width === "narrow" ? "narrow" : "wide"} class={cn(brandBand && "relative")}>
		<div class={cn("flex flex-col gap-12", rule && "border-t pt-12")}>
			{#if head}
				{@render head()}
			{:else if title}
				<SectionHead id={headId} {title} {accent} {lede} {layout} {more} />
			{/if}
			{@render children?.()}
		</div>
	</Container>
</section>
