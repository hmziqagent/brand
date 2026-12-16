<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { brandkit_kit_changelog_latest_release } from '$paraglide/messages/brandkit_kit_changelog_latest_release.js';
	import { logAnalyticsEvent } from '@hmziqrs/brand-core/firebase-analytics';
	import DocsLayout from '$brand/blocks/content/docs-layout.svelte';
	import HeatFooter from '$brand/blocks/sections/heat-footer.svelte';
	import LocaleSwitcher from '$brand/components/locale-switcher.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import { baseLocale } from '$paraglide/runtime.js';
	import { install } from '#lib/example.js';
	import { latest } from '#lib/release.js';
	import site from '#lib/site.js';

	let { data, children } = $props();

	const docAware = (href: string): string => {
		if (href === '/docs' || href.startsWith('/docs/')) {
			const slug = href.slice('/docs'.length).replace(/^\/|\/$/g, '');
			if (slug && !data.site.pages[slug]) return localizeHref(href, baseLocale);
		}
		return localizeHref(href);
	};
	const columns = $derived(
		site.footer.columns.map((col) => ({
			...col,
			links: col.links.map((item) => ({ ...item, href: docAware(item.href) }))
		}))
	);
	const status = $derived(latest ? { label: `${brandkit_kit_changelog_latest_release()} ${latest.v}`, href: localizeHref('/changelog') } : undefined);

	onMount(() => {
		const handler = (event: Event) => {
			const detail = (event as CustomEvent<{ query: string; locale: string; results: number }>).detail;
			if (!detail) return;
			logAnalyticsEvent('search', {
				surface: 'docs',
				result_count: detail.results,
				query_length: detail.query.length,
				locale: detail.locale
			});
		};
		window.addEventListener('docs-search', handler);
		return () => window.removeEventListener('docs-search', handler);
	});
</script>

{#snippet navEnd()}
	<LocaleSwitcher path={page.url.pathname} locales={data.page.alternates?.map((alternate) => alternate.locale)} />
{/snippet}

{#snippet docsFooter()}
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

<DocsLayout
	site={data.site}
	page={data.page}
	locale={data.locale}
	toc={data.toc}
	trail={data.trail}
	prev={data.prev}
	next={data.next}
	path={data.path}
	nav-end={navEnd}
	footer={docsFooter}
>
	{@render children()}
</DocsLayout>
