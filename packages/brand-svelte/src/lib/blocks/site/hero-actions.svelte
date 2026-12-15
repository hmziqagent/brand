<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { HeroActionsProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: HeroActionsProps & Omit<HTMLAttributes<HTMLDivElement>, keyof HeroActionsProps | "class"> & { class?: string; children?: Snippet } = $props();
</script>

<div data-slot="hero-actions" class={cn("flex flex-wrap gap-3 pt-2", className)} {...rest}>
	{@render children?.()}
</div>
