<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import DocsSidebar from './docs-sidebar.svelte'
	import * as Sidebar from '$brand/ui/sidebar/index.js'

	const { Story } = defineMeta({ title: 'Content/Docs/Sidebar', component: DocsSidebar })

	const menu = [
		{
			group: 'Getting started',
			pages: [
				{ title: 'Install', slug: 'install', badge: 'New' },
				{ title: 'Configuration', slug: 'configuration' },
				{ title: 'Guides', slug: 'guides', children: [{ title: 'First query', slug: 'guides/first-query' }, { title: 'Caching', slug: 'guides/caching' }] },
			],
		},
		{
			group: 'Reference',
			pages: [{ title: 'API', slug: 'reference/api' }],
		},
		{
			group: null,
			pages: [{ title: 'GitHub', href: 'https://github.com/example/example' }],
		},
	]
	const hrefForSlug = (slug: string) => '/docs/' + slug
</script>

<Story name="Default" asChild>
	<Sidebar.Provider class="contents" style="--sidebar-width: 16rem" persistenceKey="example">
		<div class="w-64 border-e">
			<DocsSidebar {menu} currentSlug="guides/first-query" {hrefForSlug} persistenceKey="example" />
		</div>
	</Sidebar.Provider>
</Story>