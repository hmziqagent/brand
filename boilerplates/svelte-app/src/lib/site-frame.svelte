<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import { focusRing } from '@hmziqrs/brand-core/recipes';
	import { cn } from '$brand/brand-utils.js';
	import { brandkit_kit_nav_skip } from '$paraglide/messages/brandkit_kit_nav_skip.js';
	import { brandkit_kit_changelog_latest_release } from '$paraglide/messages/brandkit_kit_changelog_latest_release.js';
	import type { NavLink } from '$brand/components/nav-bar.svelte';
	import NavBar from '$brand/components/nav-bar.svelte';
	import LocaleSwitcher from '$brand/components/locale-switcher.svelte';
	import LocalizedHead from '$brand/components/localized-head.svelte';
	import HeatFooter from '$brand/blocks/sections/heat-footer.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import { stripLocale } from '@hmziqrs/brand-core/i18n/routing';
	import { baseLocale, locales } from '$paraglide/runtime.js';
	import { announcement, footerCopy, install } from '#lib/example.js';
	import { latest } from '#lib/release.js';
	import site from '#lib/site.js';

	let { children }: { children: Snippet } = $props();

	const barePath = $derived(stripLocale(page.url.pathname, locales, baseLocale));
	const fullPath = $derived.by(() => {
		try {
			return `${page.url.pathname}${page.url.search}${page.url.hash}`;
		} catch {
			// why: SvelteKit throws on url.search while prerendering, and prerendered entries have no query string.
			return page.url.pathname;
		}
	});
	const localizedAnnouncement = $derived({ ...announcement, href: localizeHref(announcement.href) });
	const links = $derived(
		site.nav.map((l) => ({
			...l,
			href: l.href ? localizeHref(l.href) : undefined,
			current: Boolean(l.href) && (barePath === l.href || barePath.startsWith(`${l.href}/`)),
		})) as NavLink[],
	);
	const columns = $derived(
		site.footer.columns.map((col) => ({
			...col,
			links: col.links.map((item) => ({ ...item, href: localizeHref(item.href) })),
		})),
	);
	const cta = $derived(site.cta ? { ...site.cta, href: localizeHref(site.cta.href) } : undefined);
	const status = $derived(latest ? { label: `${brandkit_kit_changelog_latest_release()} ${latest.v}`, href: localizeHref('/changelog') } : undefined);
</script>

<LocalizedHead path={page.url.pathname} />

<a href="#main" data-slot="skip-link" class={cn("sr-only border bg-background text-sm text-foreground rounded-control focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:start-2 focus-visible:z-50 focus-visible:m-0", focusRing)}><span class="block px-3 py-2">{brandkit_kit_nav_skip()}</span></a>
<div class="flex min-h-screen flex-col bg-background text-foreground">
	<NavBar
		site={site.wordmark}
		maker={site.maker}
		href={localizeHref('/')}
		{links}
		{cta}
		github={site.github}
		announcement={localizedAnnouncement}
		currentPath={barePath}
		size="wide"
		sticky
	>
		{#snippet end()}
			<LocaleSwitcher path={fullPath} />
		{/snippet}
	</NavBar>
	<main id="main" tabindex="-1" class="flex-1 outline-none">{@render children()}</main>
	<HeatFooter
		site={site.wordmark}
		maker={site.maker}
		href={localizeHref('/')}
		tagline={site.tagline}
		{columns}
		command={install}
		{status}
		socials={site.socials}
		legal={`${site.legal} ${footerCopy.license}`}
		aside={footerCopy.aside}
	/>
</div>
