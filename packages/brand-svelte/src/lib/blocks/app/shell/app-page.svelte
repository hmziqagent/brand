<script lang="ts">
	import { container } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { AppPageProps } from "@hmziqrs/brand-core/props";

	let {
		width = "default",
		class: className,
		children,
		...rest
	}: AppPageProps & { class?: string; children: Snippet } & Record<string, unknown> = $props();
</script>

<div data-slot="app-page" class={cn("w-full px-4 py-6 md:px-8 md:py-8", className)} {...rest}>
	<div data-slot="app-page-body" class={cn("mx-auto w-full", container[width])}>
		{@render children()}
	</div>
</div>
