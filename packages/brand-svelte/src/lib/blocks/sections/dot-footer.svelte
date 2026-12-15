<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { brandSite } from "$brand/site.js";
	import Container from "$brand/blocks/site/container.svelte";
	import Tag from "$brand/components/tag.svelte";
	import PixelName from "$brand/components/pixel-name.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import FooterSocials from "$brand/components/footer-socials.svelte";
	import { socialLabel } from "@hmziqrs/brand-core/social";
	import type { DotFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		status,
		socials = [],
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: DotFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof DotFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
	const socialLinks = $derived(socials.map((s) => ("platform" in s ? { label: s.label ?? socialLabel(s.platform), href: s.href } : s)));
</script>

{#snippet footerEnd()}
	{#if socialLinks.length}<FooterSocials links={socialLinks} />{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="dot-footer" data-pointer-host="" class={className} family={family ? { site } : false} {size} {credit} legalAfter={legalAfterSnippet} end={socialLinks.length || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		<p class="max-w-[36ch] text-base [overflow-wrap:anywhere]">{tagline}</p>
		{#if status}<Tag tone="green" marker class="self-start">{status}</Tag>{/if}
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} />{/snippet}
	{#snippet legal()}{legalText}{/snippet}
	<Container {size} class="mt-12">
		<div class="border-t border-border pt-8">
			<PixelName text={site} look="dots" pitch={9} min={5} cols={140} reach={130} class="aspect-[5.4/1]" />
		</div>
	</Container>
</FooterShell>
