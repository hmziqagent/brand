<script lang="ts">
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import Glass from "$brand/components/glass.svelte";
	import HeroShell from "$brand/blocks/site/hero-shell.svelte";
	import AccentTitle from "./accent-title.svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { BrandHeroProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		accent,
		lede,
		actions,
		meta,
		align = "start",
		panel = false,
		scrim,
		wordmark,
		heading,
		stage,
		titleClass,
		class: className,
		...rest
	}: BrandHeroProps & Omit<HTMLAttributes<HTMLElement>, keyof BrandHeroProps | "class" | "children"> & {
		actions?: Snippet;
		meta?: Snippet;
		wordmark?: Snippet;
		heading?: Snippet;
		stage?: Snippet;
		class?: string;
	} = $props();

	const center = $derived(align === "center");
</script>

{#snippet body()}
	{#if lede}<p class={cn("text-lede text-pretty text-foreground", center ? "mx-auto max-w-[40rem]" : "max-w-[36rem]")}>{lede}</p>{/if}
	{#if actions}<div class={cn("mt-8 flex flex-wrap gap-3", center && "justify-center")}>{@render actions()}</div>{/if}
{/snippet}
{#snippet headingBlock()}
	{#if wordmark}<div data-display class={cn("mb-8 w-full", center && "flex justify-center")}>{@render wordmark()}</div>{/if}
	{#if heading}{@render heading()}{:else}<AccentTitle
			{title}
			{accent}
			class={cn(
				"font-semibold text-foreground",
				(scrim ?? panel) && "[text-shadow:0_2px_40px_var(--background),0_0_12px_var(--background)]",
				center ? "max-w-[15ch] text-display" : "max-w-[14ch] text-display",
				titleClass,
			)}
		/>{/if}
{/snippet}
{#snippet ledeBlock()}
	{#if panel && (lede || actions)}
		<Glass variant="smoke" class={cn("mt-6 rounded-card p-6 sm:p-8", center ? "mx-auto max-w-[44rem]" : "max-w-[40rem]")}>{@render body()}</Glass>
	{:else if lede || actions}
		<div class="mt-2">{@render body()}</div>
	{/if}
{/snippet}
{#snippet metaBlock()}
	{#if meta}<div class="mt-6 w-full">{@render meta()}</div>{/if}
{/snippet}

<HeroShell
	data-slot="brand-hero"
	align={center ? "center" : "start"}
	scrim={scrim === false ? false : stage && !center ? "reading" : false}
	class={cn("flex min-h-[min(88svh,820px)] flex-col justify-center py-24 lg:py-32", className)}
	{stage}
	heading={headingBlock}
	lede={ledeBlock}
	note={metaBlock}
	{...rest}
/>
