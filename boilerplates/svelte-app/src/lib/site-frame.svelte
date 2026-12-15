<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import NavBar from '$brand/components/nav-bar.svelte';
	import LocaleSwitcher from '$brand/components/locale-switcher.svelte';
	import LocalizedHead from '$brand/components/localized-head.svelte';
	import HeatFooter from '$brand/blocks/sections/heat-footer.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import { stripLocale } from '@hmziqrs/brand-core/i18n/routing';
	import { locales } from '$paraglide/runtime.js';
	import { announcement, footerColumns, footerSocials, navLinks, site } from '#lib/example.js';

	let { children }: { children: Snippet } = $props();

	const barePath = $derived(stripLocale(page.url.pathname, locales));
	const fullPath = $derived(`${page.url.pathname}${page.url.search}${page.url.hash}`);
	const links = $derived(
		navLinks.map((l) => ({
			...l,
			href: l.href ? localizeHref(l.href) : undefined,
			current: Boolean(l.href) && (barePath === l.href || barePath.startsWith(`${l.href}/`)),
		})),
	);
	const columns = $derived(
		footerColumns.map((col) => ({
			...col,
			links: col.links.map((item) => ({ ...item, href: localizeHref(item.href) })),
		})),
	);
</script>

<LocalizedHead path={page.url.pathname} />

<div class="flex min-h-screen flex-col bg-background text-foreground">
	<NavBar
		site={site.name}
		maker={site.maker}
		href={localizeHref('/')}
		{links}
		cta={{ label: 'Get started', href: localizeHref('/docs/installation') }}
		github="https://github.com"
		{announcement}
		size="wide"
		sticky
	>
		{#snippet end()}
			<LocaleSwitcher path={fullPath} />
		{/snippet}
	</NavBar>
	<main class="flex-1">{@render children()}</main>
	<HeatFooter
		site={site.name}
		maker={site.maker}
		href={localizeHref('/')}
		tagline="Example tagline: one sentence on what the project does. Replace it with your own."
		{columns}
		command={site.install}
		status={{ label: 'Latest release 0.4.0', href: localizeHref('/changelog') }}
		socials={footerSocials}
		legal="© 2026 example. MIT licensed."
		aside="Example footer"
	/>
</div>
