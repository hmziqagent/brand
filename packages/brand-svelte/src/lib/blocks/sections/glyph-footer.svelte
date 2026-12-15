<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { brandSite } from "$brand/site.js";
	import Container from "$brand/blocks/site/container.svelte";
	import PixelName from "$brand/components/pixel-name.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import FooterSocials from "$brand/components/footer-socials.svelte";
	import { socialLabel } from "@hmziqrs/brand-core/social";
	import { brandkit_kit_glyph_footer_hint } from "$paraglide/messages/brandkit_kit_glyph_footer_hint.js";
	import type { GlyphFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		hint: hintProp,
		labels,
		socials = [],
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: GlyphFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof GlyphFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
	const hint = $derived(hintProp ?? labels?.hint ?? brandkit_kit_glyph_footer_hint());
	const socialLinks = $derived(socials.map((s) => ("platform" in s ? { label: s.label ?? socialLabel(s.platform), href: s.href } : s)));
</script>

{#snippet footerEnd()}
	{#if socialLinks.length}<FooterSocials links={socialLinks} />{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="glyph-footer" class={className} family={family ? { site } : false} {size} {credit} legalAfter={legalAfterSnippet} end={socialLinks.length || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet top()}
		<div data-pointer-host>
			<Container {size} class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-12">
				{#if hint}<p class={cn(type.small, "hidden sm:block")}>{hint}</p>{/if}
			</Container>
			<Container {size} class="pt-6 pb-4">
				<PixelName text={site} look="glyphs" pitch={14} min={6} cols={90} reach={120} class="aspect-[2.4/1] sm:aspect-[3.6/1]" />
			</Container>
		</div>
	{/snippet}
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		<p class="max-w-[38ch] text-base">{tagline}</p>
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} />{/snippet}
	{#snippet legal()}{legalText}{/snippet}
</FooterShell>
