<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import Container from "$brand/blocks/site/container.svelte";
	import Tag from "$brand/components/tag.svelte";
	import CommandBox from "$brand/components/command-box.svelte";
	import HeatField from "$brand/components/heat-field.svelte";
	import FitWordmark from "$brand/components/fit-wordmark.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import FooterSocials from "$brand/components/footer-socials.svelte";
	import { socialLabel } from "@hmziqrs/brand-core/social";
	import type { HeatFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		command,
		status,
		socials = [],
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		aside,
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: HeatFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof HeatFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
	const socialLinks = $derived(socials.map((s) => ("platform" in s ? { label: s.label ?? socialLabel(s.platform), href: s.href } : s)));
</script>

{#snippet footerLegalAfter()}
	{#if legalText && aside}{" · "}{/if}{aside}{@render legalAfterSnippet?.()}
{/snippet}

{#snippet footerEnd()}
	{#if socialLinks.length}<FooterSocials links={socialLinks} />{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="heat-footer" class={cn("overflow-hidden", className)} family={family ? { site } : false} {size} {credit} legal={legalText} legalAfter={aside || legalAfterSnippet ? footerLegalAfter : undefined} end={socialLinks.length || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		{#if tagline}<p class="max-w-[34ch] text-base">{tagline}</p>{/if}
		{#if command}<CommandBox {command} class="w-full max-w-sm bg-background" />{/if}
		{#if status}<Tag tone="green" marker href={status.href} class="self-start">{status.label}</Tag>{/if}
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} />{/snippet}
	<div class="relative mt-6">
		<div class="relative h-[clamp(150px,21vw,300px)]">
			<HeatField class="[mask-image:linear-gradient(to_bottom,black_58%,transparent)]" />
		</div>
		<Container {size} class="relative -mt-[clamp(52px,9.6vw,136px)]">
			<FitWordmark name={site} max={250} />
		</Container>
	</div>
</FooterShell>
