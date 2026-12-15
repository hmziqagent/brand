<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import type { HeroTitleProps } from "@hmziqrs/brand-core/props";

	let { size = "default", class: className, children, ...rest }: HeroTitleProps & { class?: string; children?: import("svelte").Snippet } & Record<string, unknown> = $props();
</script>

<h1 data-slot="hero-title" class={cn(size === "default" ? type.display : type.title, className)} {...rest}>
	{@render children?.()}
</h1>
