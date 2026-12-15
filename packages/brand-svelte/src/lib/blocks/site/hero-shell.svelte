<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import Container from "./container.svelte";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { HeroShellProps } from "@hmziqrs/brand-core/props";

	const reading = "bg-[linear-gradient(to_right,color-mix(in_oklab,var(--background)_86%,transparent)_0%,color-mix(in_oklab,var(--background)_74%,transparent)_34%,color-mix(in_oklab,var(--background)_30%,transparent)_52%,transparent_64%)] rtl:bg-[linear-gradient(to_left,color-mix(in_oklab,var(--background)_86%,transparent)_0%,color-mix(in_oklab,var(--background)_74%,transparent)_34%,color-mix(in_oklab,var(--background)_30%,transparent)_52%,transparent_64%)]";
	const centered = "bg-[radial-gradient(ellipse_46%_44%_at_50%_34%,color-mix(in_oklab,var(--background)_84%,transparent)_0%,color-mix(in_oklab,var(--background)_70%,transparent)_55%,transparent_100%)]";

	let {
		align = "start",
		scrim = false,
		asideSize = "half",
		stage,
		heading,
		lede,
		actions,
		note,
		aside,
		below,
		class: className,
		...rest
	}: HeroShellProps &
		Omit<HTMLAttributes<HTMLElement>, "class"> & {
			class?: string;
			stage?: Snippet;
			heading?: Snippet;
			lede?: Snippet;
			actions?: Snippet;
			note?: Snippet;
			aside?: Snippet;
			below?: Snippet;
		} = $props();

	const center = $derived(align === "center");
	const scrimClass = $derived(scrim === "reading" ? reading : scrim === "centered" ? centered : undefined);
	const grid = $derived(aside && !center ? (asideSize === "wide" ? "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" : "md:grid-cols-2") : undefined);
	const copyClass = $derived(cn("flex min-w-0 flex-col gap-6", center ? "mx-auto max-w-[52rem] items-center text-center" : "max-w-xl"));
	const asideClass = $derived(cn("relative min-w-0 empty:hidden", center ? "mx-auto mt-12 w-full max-w-[1120px] lg:mt-16" : asideSize === "wide" ? "max-lg:contents" : "max-md:contents"));
</script>

<section data-slot="hero-shell" data-align={align} data-pointer-host class={cn("relative isolate overflow-hidden", className)} {...rest}>
	<div class="absolute inset-0 -z-10">{#if stage}{@render stage()}{/if}</div>
	{#if scrimClass}<div aria-hidden="true" data-slot="hero-shell-scrim" class={cn("pointer-events-none absolute inset-0 -z-[5]", scrimClass)}></div>{/if}
	<Container width="wide" class={cn("relative grid items-center gap-12 pointer-events-none [&>*]:pointer-events-auto", grid)}>
		<div data-slot="hero-copy" class={copyClass}>
			{#if heading}{@render heading()}{/if}
			{#if lede}{@render lede()}{/if}
			{#if actions}{@render actions()}{/if}
			{#if note}{@render note()}{/if}
		</div>
		<div data-slot="hero-aside" class={asideClass}>{#if aside}{@render aside()}{/if}</div>
		<div data-slot="hero-below" class="mt-2 min-w-0 w-full col-span-full empty:hidden">{#if below}{@render below()}{/if}</div>
	</Container>
</section>
