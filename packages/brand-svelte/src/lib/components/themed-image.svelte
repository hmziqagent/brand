<script lang="ts">
	import type { HTMLImgAttributes } from "svelte/elements";
	import type { ThemedImageProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";

	type Props = ThemedImageProps & Omit<HTMLImgAttributes, keyof ThemedImageProps | "src" | "alt" | "class"> & { class?: string };

	let { image, loading = "lazy", fetchpriority, sizes, width, height, class: className, ...rest }: Props = $props();

	const src = $derived(typeof image.src === "string" ? brandSite().link(image.src) : image.src.src);
	const cls = $derived(cn(image.lineArt && "invert dark:invert-0", className));
</script>

<img
	data-slot="themed-image"
	{src}
	alt={image.alt}
	width={width ?? image.width}
	height={height ?? image.height}
	{loading}
	decoding="async"
	{fetchpriority}
	{sizes}
	class={cls}
	{...rest}
/>
