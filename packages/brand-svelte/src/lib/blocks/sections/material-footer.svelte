<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { Button } from "$brand/ui/button/index.js";
	import Container from "$brand/blocks/site/container.svelte";
	import Tag from "$brand/components/tag.svelte";
	import ShaderMaterial from "$brand/components/shader-material.svelte";
	import DitherName from "$brand/components/dither-name.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import type { MaterialFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		cta,
		status,
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		aside,
		preset = "folded-foil",
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: MaterialFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof MaterialFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
</script>

{#snippet footerEnd()}
	{#if aside}<span>{aside}</span>{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="material-footer" class={cn("dark", className)} family={family ? { site } : false} {size} {credit} legalAfter={legalAfterSnippet} end={aside || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet stage()}
		<div class="absolute -inset-10 [filter:blur(10px)_brightness(0.7)_saturate(1.2)]">
			<ShaderMaterial {preset} rendering="image" controls={false} sizes="100vw" opacity={0.85} class="absolute inset-0 h-full w-full" />
		</div>
		<div class="absolute inset-0 bg-[linear-gradient(to_bottom,var(--background)_0%,color-mix(in_oklab,var(--background)_76%,transparent)_34%,color-mix(in_oklab,var(--background)_38%,transparent)_72%,color-mix(in_oklab,var(--background)_22%,transparent))]"></div>
	{/snippet}
	{#snippet top()}
		{#if cta}
			<Container {size} class="pt-16 sm:pt-24">
				<div class="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 border-b border-border pb-12">
					<h2 class="max-w-[16ch] text-title font-medium text-balance">{cta.title}</h2>
					<div class="flex flex-wrap gap-3">
						<Button href={cta.primary.href} size="lg">{cta.primary.label}<ArrowRight class="lucide" data-icon="inline-end" /></Button>
						{#if cta.secondary}<Button href={cta.secondary.href} size="lg" variant="outline">{cta.secondary.label}</Button>{/if}
					</div>
				</div>
			</Container>
		{/if}
	{/snippet}
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		<p class="max-w-[34ch] text-lg">{tagline}</p>
		{#if status}<Tag tone="green" marker class="self-start">{status}</Tag>{/if}
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} class="sm:grid-cols-4" linkClass="[text-shadow:0_1px_12px_var(--background)]" />{/snippet}
	{#snippet legal()}{legalText}{/snippet}
	<Container {size} class="mt-16">
		<DitherName name={site} block={6} animate />
	</Container>
</FooterShell>
