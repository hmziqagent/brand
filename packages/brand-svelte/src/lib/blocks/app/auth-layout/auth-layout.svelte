<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { AuthLayoutProps } from "@hmziqrs/brand-core/props";

	let {
		variant = "centered",
		brand,
		title,
		description,
		aside,
		footer,
		class: className,
		children,
		...rest
	}: Omit<AuthLayoutProps, "title" | "description"> & Record<string, unknown> & {
		brand: Snippet;
		title: Snippet | string;
		description?: Snippet | string;
		aside?: Snippet;
		footer?: Snippet;
		class?: string;
		children: Snippet;
	} = $props();

	const column = "flex w-full max-w-sm flex-col px-4 py-12 md:py-16";
</script>

{#snippet columnBody()}
	{@render brand()}
	<header class="mt-12 flex flex-col gap-2">
		<h1 class="text-xl font-medium">
			{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
		</h1>
		{#if description}
			<p class="text-sm text-muted-foreground">
				{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
			</p>
		{/if}
	</header>
	<div class="mt-8 flex flex-col">
		{@render children()}
	</div>
	{#if footer}
		<div class="mt-auto pt-12">
			{@render footer()}
		</div>
	{/if}
{/snippet}

{#if variant === "split"}
	<div data-slot="auth-layout" class={cn("grid min-h-dvh md:grid-cols-2", className)} {...rest}>
		<div class="flex flex-col md:justify-center">
			<div class={cn(column, "mx-auto")}>
				{@render columnBody()}
			</div>
		</div>
		<div class="relative hidden items-center justify-center overflow-hidden border-s border-border p-12 md:flex">
			{@render aside?.()}
		</div>
	</div>
{:else}
	<div data-slot="auth-layout" class={cn(column, "min-h-dvh mx-auto", className)} {...rest}>
		{@render columnBody()}
	</div>
{/if}
