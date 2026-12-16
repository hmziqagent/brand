<script lang="ts">
	import { page } from '$app/state';
	import { brandkit_pages_head_not_found_description } from '$paraglide/messages/brandkit_pages_head_not_found_description.js';
	import type { SiteHeadProps } from '@hmziqrs/brand-core/props';
	import NotFoundPage from '$brand/blocks/content/not-found-page.svelte';
	import SiteFrame from '#lib/site-frame.svelte';
	import { notFoundPage } from '#lib/pages.js';
	import site from '#lib/site.js';

	const missing = $derived(page.status === 404);
	const data = $derived(
		missing
			? notFoundPage()
			: {
					...notFoundPage(),
					status: String(page.status),
					title: 'Something went wrong'
				}
	);
	const ogClean = $derived(page.url.pathname.replace(/\/+$/, ''));
	const head: SiteHeadProps = $derived({
		title: missing ? `Page not found · ${site.name}` : `Something went wrong · ${site.name}`,
		description: missing
			? brandkit_pages_head_not_found_description({ siteName: site.name })
			: 'An error happened while drawing this page.',
		pathname: page.url.pathname,
		canonical: false,
		theme: false,
		image: {
			src: ogClean ? `/og${ogClean}.png` : '/og.png',
			width: 1200,
			height: 630,
			alt: missing ? 'Page not found' : 'Something went wrong'
		}
	});
</script>

<SiteFrame {head}><NotFoundPage {data} /></SiteFrame>
