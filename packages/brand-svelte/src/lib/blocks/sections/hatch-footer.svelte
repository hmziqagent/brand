<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import { Button } from "$brand/ui/button/index.js";
	import Container from "$brand/blocks/site/container.svelte";
	import DotName from "$brand/components/dot-name.svelte";
	import DiagonalHatch from "$brand/components/diagonal-hatch.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import FooterSocials from "$brand/components/footer-socials.svelte";
	import { socialLabel } from "@hmziqrs/brand-core/social";
	import type { HatchFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		contact,
		socials = [],
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: HatchFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof HatchFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
	const socialLinks = $derived(socials.map((s) => ("platform" in s ? { label: s.label ?? socialLabel(s.platform), href: s.href } : s)));
</script>

{#snippet footerEnd()}
	{#if socialLinks.length}<FooterSocials links={socialLinks} />{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="hatch-footer" class={className} family={family ? { site } : false} {size} {credit} legalAfter={legalAfterSnippet} end={socialLinks.length || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		<p class="max-w-[36ch] text-base">{tagline}</p>
		{#if contact}<Button href={contact.href} variant="outline" class="self-start">{contact.label}</Button>{/if}
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} />{/snippet}
	{#snippet legal()}{legalText}{/snippet}
	<div data-pointer-host class="relative isolate mt-16 overflow-hidden border-t border-border">
		<DiagonalHatch variant="frame" class="-z-10 opacity-60" />
		<Container {size} class="py-12 sm:py-16">
			<DotName word={site} class="mx-auto w-[min(100%,820px)]" />
		</Container>
	</div>
</FooterShell>
