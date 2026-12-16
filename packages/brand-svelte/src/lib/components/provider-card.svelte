<script lang="ts" module>
	export type { ProviderVendor } from "@hmziqrs/brand-core/data";
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ProviderCardProps } from "@hmziqrs/brand-core/props";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_provider_api_key } from "$paraglide/messages/brandkit_kit_provider_api_key.js";
	import { brandkit_kit_provider_base_url } from "$paraglide/messages/brandkit_kit_provider_base_url.js";
	import { brandkit_kit_provider_docs } from "$paraglide/messages/brandkit_kit_provider_docs.js";
	import { brandkit_kit_provider_models } from "$paraglide/messages/brandkit_kit_provider_models.js";
	import { brandkit_kit_provider_pricing } from "$paraglide/messages/brandkit_kit_provider_pricing.js";
	import { brandkit_kit_provider_signup } from "$paraglide/messages/brandkit_kit_provider_signup.js";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import BrandIcon from "./brand-icon.svelte";
	import IconTile from "./icon-tile.svelte";
	import Tag from "./tag.svelte";

	let {
		provider,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProviderCardProps & { class?: string } = $props();

	const href = $derived(provider.href ?? provider.docsHref);
	const docsLabel = $derived(labels?.docs ?? brandkit_kit_provider_docs());
	const signupLabel = $derived(labels?.signup ?? brandkit_kit_provider_signup());
	const pricingLabel = $derived(labels?.pricing ?? brandkit_kit_provider_pricing());
	const modelsLabel = $derived(labels?.models ?? brandkit_kit_provider_models());
	const baseUrlLabel = $derived(labels?.baseUrl ?? brandkit_kit_provider_base_url());
	const apiKeyLabel = $derived(labels?.apiKey ?? brandkit_kit_provider_api_key());
	const models = $derived(provider.models?.slice(0, 4) ?? []);
	const extraModels = $derived((provider.models?.length ?? 0) - models.length);
	const external = (url: string) => /^https?:\/\//i.test(url);
</script>

<article {...rest} data-slot="provider-card" class={cn("group relative flex min-w-0 flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10 transition-shadow duration-300 hover:ring-foreground/25 motion-reduce:transition-none", className)}>
	<div class="flex items-center gap-3">
		<IconTile>
			{#if provider.icon}<BrandIcon icon={provider.icon} />{:else if provider.letter}<span aria-hidden="true" class="font-mono text-sm font-semibold">{provider.letter}</span>{/if}
		</IconTile>
		<h3 class={type.item}>
			{#if href}<a {href} class="decoration-brand-ink underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:rounded-[inherit] focus-visible:ring-3 focus-visible:ring-ring/50">{provider.name}</a>{:else}{provider.name}{/if}
		</h3>
	</div>
	{#if provider.tagline}<p class="text-sm text-muted-foreground">{provider.tagline}</p>{/if}
	{#if provider.baseUrl}
		<p class="min-w-0 truncate font-mono text-sm text-foreground" dir="ltr"><span class="sr-only">{baseUrlLabel}: </span>{provider.baseUrl}</p>
	{/if}
	{#if models.length > 0}
		<ul aria-label={modelsLabel} class="flex flex-wrap gap-2">
			{#each models as model, mi (mi)}<li><Tag>{model}</Tag></li>{/each}
			{#if extraModels > 0}<li><Tag>{`+${extraModels}`}</Tag></li>{/if}
		</ul>
	{/if}
	{#if provider.pricing}
		<p class="text-sm text-muted-foreground"><span>{pricingLabel}: </span><span class="text-foreground">{provider.pricing}</span></p>
	{/if}
	{#if provider.apiKeyEnv}
		<p class="text-sm text-muted-foreground"><span>{apiKeyLabel}: </span><span class="font-mono text-foreground" dir="ltr">{provider.apiKeyEnv}</span></p>
	{/if}
	{#if provider.notes && provider.notes.length > 0}
		<div class="flex flex-col gap-2">
			{#each provider.notes as note, ni (ni)}<p class="text-sm text-muted-foreground">{note}</p>{/each}
		</div>
	{/if}
	{#if provider.docsHref || provider.signupHref}
		<div class="mt-auto flex flex-wrap gap-2 pt-2">
			{#if provider.docsHref}<ButtonLink href={provider.docsHref} variant="ghost" size="sm" class="relative z-10" target={external(provider.docsHref) ? "_blank" : undefined} rel={external(provider.docsHref) ? "noopener noreferrer" : undefined}>{docsLabel}</ButtonLink>{/if}
			{#if provider.signupHref}<ButtonLink href={provider.signupHref} variant="ghost" size="sm" class="relative z-10" target={external(provider.signupHref) ? "_blank" : undefined} rel={external(provider.signupHref) ? "noopener noreferrer" : undefined}>{signupLabel}</ButtonLink>{/if}
		</div>
	{/if}
</article>