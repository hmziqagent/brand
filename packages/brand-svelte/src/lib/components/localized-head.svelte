<script lang="ts">
	import { brandLocale } from "$brand/i18n.js";
	import { brandSite } from "$brand/site.js";
	import { baseLocale as projectBaseLocale, locales as projectLocales } from "$paraglide/runtime.js";
	import { localizedAlternates } from "@hmziqrs/brand-core/i18n/routing";
	import type { LocalizedHeadProps } from "@hmziqrs/brand-core/props";

	let {
		path,
		url = brandSite().url,
		locale = brandLocale(),
		locales = projectLocales,
		baseLocale = projectBaseLocale,
		basePath = brandSite().basePath,
		canonical = true,
	}: LocalizedHeadProps = $props();

	const alternates = $derived(localizedAlternates(path, locales, { url, locale, baseLocale, basePath }));
</script>

<svelte:head>
	{#if canonical}<link rel="canonical" href={alternates.canonical} />{/if}
	{#each alternates.alternates as alternate (alternate.hreflang)}
		<link rel="alternate" hreflang={alternate.hreflang} href={alternate.href} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={alternates.xDefault} />
</svelte:head>
