<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import { brandSite } from "$brand/site.js";
	import { Button } from "$brand/ui/button/index.js";
	import Container from "$brand/blocks/site/container.svelte";
	import CommandBox from "$brand/components/command-box.svelte";
	import VoxelField from "$brand/components/voxel-field.svelte";
	import FooterShell from "$brand/components/footer-shell.svelte";
	import FooterBrand from "$brand/components/footer-brand.svelte";
	import FooterColumns from "$brand/components/footer-columns.svelte";
	import FooterSocials from "$brand/components/footer-socials.svelte";
	import { socialLabel } from "@hmziqrs/brand-core/social";
	import type { VoxelFooterProps } from "@hmziqrs/brand-core/props";

	let {
		site,
		maker,
		href = brandSite().link("/"),
		tagline,
		columns: columnList,
		cta,
		command,
		socials = [],
		legal: legalText = brandSite().legal,
		credit,
		family = true,
		size = "wide",
		legalAfter: legalAfterSnippet,
		end: endSnippet,
		class: className,
		...rest
	}: VoxelFooterProps &
		Omit<HTMLAttributes<HTMLElement>, keyof VoxelFooterProps | "class" | "children"> & {
			class?: string;
			legalAfter?: Snippet;
			end?: Snippet;
		} = $props();
	const socialLinks = $derived(socials.map((s) => ("platform" in s ? { label: s.label ?? socialLabel(s.platform), href: s.href } : s)));
</script>

{#snippet footerEnd()}
	{#if socialLinks.length}<FooterSocials links={socialLinks} />{/if}{@render endSnippet?.()}
{/snippet}

<FooterShell data-slot="voxel-footer" class={className} family={family ? { site } : false} {size} {credit} legalAfter={legalAfterSnippet} end={socialLinks.length || endSnippet ? footerEnd : undefined} {...rest}>
	{#snippet top()}
		<div data-pointer-host class="relative isolate overflow-hidden border-b border-border">
			<VoxelField size={22} reach={150} lift={72} quiet class="-z-20" />
			<div aria-hidden="true" class="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--background)_90%,transparent),color-mix(in_oklab,var(--background)_55%,transparent))] lg:bg-[linear-gradient(to_right,var(--background)_0%,color-mix(in_oklab,var(--background)_90%,transparent)_36%,transparent_68%)] rtl:lg:bg-[linear-gradient(to_left,var(--background)_0%,color-mix(in_oklab,var(--background)_90%,transparent)_36%,transparent_68%)]"></div>
			<Container {size} class="flex min-h-[clamp(320px,30vw,420px)] flex-col justify-center gap-6 py-16">
				{#if cta}<h2 class="max-w-[14ch] text-title font-medium text-balance">{cta.title}</h2>{/if}
				{#if command}<CommandBox {command} class="w-full max-w-xl bg-background" />{/if}
				{#if cta}
					<div class="flex flex-wrap gap-3">
						<Button href={cta.primary.href} size="lg">{cta.primary.label}<ArrowRight class="lucide" data-icon="inline-end" /></Button>
						{#if cta.secondary}<Button href={cta.secondary.href} size="lg" variant="outline">{cta.secondary.label}</Button>{/if}
					</div>
				{/if}
			</Container>
		</div>
	{/snippet}
	{#snippet brand()}
		<FooterBrand {site} {maker} {href} />
		<p class="max-w-[34ch] text-base">{tagline}</p>
	{/snippet}
	{#snippet columns()}<FooterColumns columns={columnList} />{/snippet}
	{#snippet legal()}{legalText}{/snippet}
</FooterShell>
