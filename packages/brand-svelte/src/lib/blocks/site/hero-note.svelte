<script lang="ts">
	import Marker from "$brand/components/marker.svelte";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { HeroNoteProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: HeroNoteProps & Omit<HTMLAttributes<HTMLSpanElement>, keyof HeroNoteProps | "class"> & { class?: string; children?: Snippet } = $props();
</script>

<span data-slot="hero-note" class={cn("inline-flex items-center gap-3", className)} {...rest}>
	<Marker class="text-brand-ink" />
	{@render children?.()}
</span>
