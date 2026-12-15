<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { HeroNotesProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: HeroNotesProps & Omit<HTMLAttributes<HTMLDivElement>, keyof HeroNotesProps | "class"> & { class?: string; children?: Snippet } = $props();
</script>

<div data-slot="hero-notes" class={cn("flex flex-wrap items-center gap-x-6 gap-y-2", type.small, className)} {...rest}>
	{@render children?.()}
</div>
