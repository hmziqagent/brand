<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { ProductHeroProps } from "@hmziqrs/brand-core/props";
	import CommandBox from "$brand/components/command-box.svelte";
	import HeroShell from "$brand/blocks/site/hero-shell.svelte";
	import AccentTitle from "./accent-title.svelte";

	let {
		title,
		accent,
		lede,
		heading,
		ledeContent,
		actions,
		install,
		installLabel,
		note,
		layout = "split",
		visual,
		stage,
		class: className,
		...rest
	}: ProductHeroProps &
		Omit<HTMLAttributes<HTMLElement>, keyof ProductHeroProps | "class" | "children"> & {
			heading?: Snippet;
			ledeContent?: Snippet;
			actions?: Snippet;
			note?: Snippet;
			visual?: Snippet;
			stage?: Snippet;
			class?: string;
		} = $props();

	const centered = $derived(layout === "centered");
	const ledeClass = $derived(cn("mt-2 text-lede text-pretty text-foreground/90", stage && "text-foreground [text-shadow:0_1px_24px_var(--background),0_0_10px_var(--background)]", centered ? "max-w-[44rem]" : "max-w-[34rem]"));
</script>

{#snippet headingBlock()}{#if heading}{@render heading()}{:else}<AccentTitle {title} {accent} class={cn("font-semibold text-foreground", stage && "[text-shadow:0_2px_40px_var(--background),0_0_14px_var(--background)]", centered ? "max-w-[18ch] text-display" : "max-w-[13ch] text-display")} />{/if}{/snippet}
{#snippet ledeBlock()}{#if ledeContent}<div class={ledeClass}>{@render ledeContent()}</div>{:else if lede}<p class={ledeClass}>{lede}</p>{/if}{/snippet}
{#snippet actionsBlock()}
	{#if actions}<div data-slot="product-hero-actions" class={cn("mt-2 flex flex-wrap gap-3", centered && "justify-center")}>{@render actions()}</div>{/if}
{/snippet}
{#snippet noteBlock()}
	{#if install}
		<div class={cn("mt-2 w-full max-w-[30rem]", centered && "mx-auto")}>
			{#if installLabel}<p class={cn("mb-2 text-sm font-medium text-foreground", centered && "text-center")}>{installLabel}</p>{/if}
			<CommandBox command={install} class="bg-background text-start" />
		</div>
	{/if}
	{#if note}<div class={cn("mt-2", centered && "flex justify-center")}>{@render note()}</div>{/if}
{/snippet}
{#snippet visualBlock()}
	{#if visual}{@render visual()}{/if}
{/snippet}

<HeroShell
	data-slot="product-hero"
	data-layout={layout}
	align={centered ? "center" : "start"}
	scrim={centered ? "centered" : stage ? "reading" : false}
	asideSize="wide"
	class={cn(centered ? "pt-16 pb-16 lg:pt-24" : "py-16 lg:py-32", className)}
	{stage}
	heading={headingBlock}
	lede={ledeBlock}
	actions={actionsBlock}
	note={noteBlock}
	aside={visual ? visualBlock : undefined}
	{...rest}
/>
