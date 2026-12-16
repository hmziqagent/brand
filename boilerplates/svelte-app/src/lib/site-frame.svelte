<script lang="ts">
	import { page } from '$app/state';
	import type { ComponentProps, Snippet } from 'svelte';
	import { brandkit_kit_changelog_latest_release } from '$paraglide/messages/brandkit_kit_changelog_latest_release.js';
	import type { NavLink } from '$brand/components/nav-bar.svelte';
	import SiteLayout from '$brand/blocks/site/site-layout.svelte';
	import LocaleSwitcher from '$brand/components/locale-switcher.svelte';
	import LocalizedHead from '$brand/components/localized-head.svelte';
	import HeatFooter from '$brand/blocks/sections/heat-footer.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import { stripLocale } from '@hmziqrs/brand-core/i18n/routing';
	import { baseLocale, locales } from '$paraglide/runtime.js';
	import { install } from '#lib/example.js';
	import { latest } from '#lib/release.js';
	import site from '#lib/site.js';

	let {
		children,
		head,
		locales: pageLocales,
		docSlugs
	}: {
		children: Snippet;
		head?: ComponentProps<typeof SiteLayout>['head'];
		locales?: readonly string[];
		docSlugs?: readonly string[];
	} = $props();

	const docAware = (href: string): string => {
		if (href === "/docs" || href.startsWith("/docs/")) {
			const slug = href.slice("/docs".length).replace(/^\/|\/$/g, "");
			if (slug && docSlugs && !docSlugs.includes(slug)) return localizeHref(href, baseLocale);
		}
		return localizeHref(href);
	};

	const barePath = $derived(stripLocale(page.url.pathname, locales, baseLocale));
	const fullPath = $derived.by(() => {
		try {
			return `${page.url.pathname}${page.url.search}${page.url.hash}`;
		} catch {
			// why: SvelteKit throws on url.search while prerendering, and prerendered entries have no query string.
			return page.url.pathname;
		}
	});
	const announcement = $derived({
		text: latest ? `Example announcement: v${latest.v} is out, read what changed` : 'Example announcement: read what changed',
		href: '/changelog',
		preset: 'copper-sweep',
	});
	const localizedAnnouncement = $derived({ ...announcement, href: localizeHref(announcement.href) });
	const links = $derived(
		site.nav.map((l) => ({
			...l,
			href: l.href ? docAware(l.href) : undefined,
			current: Boolean(l.href) && (barePath === l.href || barePath.startsWith(`${l.href}/`)),
		})) as NavLink[],
	);
	const columns = $derived(
		site.footer.columns.map((col) => ({
			...col,
			links: col.links.map((item) => ({ ...item, href: docAware(item.href) })),
		})),
	);
	const cta = $derived(site.cta ? { ...site.cta, href: docAware(site.cta.href) } : undefined);
	const status = $derived(latest ? { label: `${brandkit_kit_changelog_latest_release()} ${latest.v}`, href: localizeHref('/changelog') } : undefined);
</script>

{#snippet navEnd()}
	<LocaleSwitcher path={fullPath} locales={pageLocales} />
{/snippet}

{#snippet headContent()}
	<LocalizedHead path={page.url.pathname} locales={pageLocales} />
{/snippet}

{#snippet footerContent()}
	<HeatFooter
		site={site.wordmark}
		maker={site.maker}
		href={localizeHref('/')}
		tagline={site.tagline}
		{columns}
		command={install}
		{status}
		socials={site.socials}
		legal={site.legal}
	/>
{/snippet}

<SiteLayout
	head={head ?? { canonical: false, theme: false, pathname: page.url.pathname }}
	path={page.url.pathname}
	rhythm="flush"
	site={site.wordmark}
	maker={site.maker}
	nav={{
		links,
		cta,
		github: site.github,
		announcement: localizedAnnouncement,
		currentPath: barePath,
		size: "wide",
		sticky: true,
		href: localizeHref('/'),
	}}
	footer={false}
	{headContent}
	nav-end={navEnd}
	{footerContent}
>
	{@render children()}
</SiteLayout>
