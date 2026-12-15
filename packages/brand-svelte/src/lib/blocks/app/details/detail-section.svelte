<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { DetailSectionProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		description,
		tone = "default",
		actions,
		children,
		class: className,
		...rest
	}: Omit<DetailSectionProps, "title" | "description"> & {
		title: Snippet | string;
		description?: Snippet | string;
		actions?: Snippet;
		children: Snippet;
		class?: string;
	} & Record<string, unknown> = $props();

	const titleId = $props.id();
</script>

<section data-slot="detail-section" aria-labelledby={titleId} class={cn("flex flex-col gap-3", className)} {...rest}>
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
		<h2 id={titleId} class="text-base font-medium">
			{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
		</h2>
		{#if actions}
			<div class="flex flex-wrap items-center gap-2">
				{@render actions()}
			</div>
		{/if}
	</div>
	{#if description}
		<p class="max-w-prose text-sm text-muted-foreground">
			{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
		</p>
	{/if}
	<div class={cn("rounded-card border border-border px-4 sm:px-6", tone === "destructive" && "border-destructive/40")}>
		{@render children()}
	</div>
</section>
