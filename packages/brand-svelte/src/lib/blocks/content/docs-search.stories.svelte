<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import DocsSearch from './docs-search.svelte'

	const { Story } = defineMeta({ title: 'Content/Docs/Search', component: DocsSearch })

	const items = [
		{ title: 'Install', href: '/docs/install', slug: 'install', locale: 'en', group: 'Getting started', lede: 'Add the crate and register the client.' },
		{ title: 'First query', href: '/docs/guides/first-query', slug: 'guides/first-query', locale: 'en', group: 'Guides', lede: 'Fetch your first project list.' },
		{ title: 'Caching', href: '/docs/guides/caching', slug: 'guides/caching', locale: 'en', group: 'Guides', lede: 'Staleness windows and invalidation.', badge: 'New' },
	]
</script>

<Story name="Default" asChild>
	<div class="flex w-72 items-center gap-4 px-6 py-4">
		<DocsSearch {items} locale="en" />
		<span class="text-sm text-muted-foreground">Press ⌘K or / to search; without a built index it filters these pages.</span>
	</div>
</Story>