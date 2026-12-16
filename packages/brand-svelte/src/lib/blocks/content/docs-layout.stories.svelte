<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import DocsLayout from './docs-layout.svelte'

	const { Story } = defineMeta({ title: 'Content/Docs/Layout', component: DocsLayout })

	const site = {
		product: 'Example',
		base: '',
		github: 'https://github.com/example/example',
		locale: 'en',
		locales: ['en'],
		homeHref: '/docs',
		versions: [{ label: 'v2', href: '/docs/v2/install', current: true }, { label: 'v1', href: '/docs/v1/install' }],
		start: 'install',
		menu: [
			{
				group: 'Getting started',
				pages: [
					{ title: 'Install', slug: 'install', badge: 'New' },
					{ title: 'Guides', slug: 'guides', children: [{ title: 'First query', slug: 'guides/first-query' }] },
				],
			},
			{
				group: null,
				pages: [{ title: 'GitHub', href: 'https://github.com/example/example' }],
			},
		],
		pages: {
			install: {
				slug: 'install',
				translationKey: 'install',
				locale: 'en',
				title: 'Install',
				lede: 'Add the crate and register the client.',
				groupPath: ['Getting started'],
				group: 'Getting started',
				updated: '2026-11-02',
				reviewed: '2026-11-20',
				applies: 'Example 2.x',
			},
		},
		order: ['install'],
	}
	const toc = [
		{ id: 'install', label: 'Install', depth: 2 },
		{ id: 'verify', label: 'Verify', depth: 2 },
	] as const
</script>

<Story name="Default" asChild>
	<DocsLayout {site} page={site.pages.install}>
		<p>Add the dependency, then register the global client in your app entry point.</p>
		<h2 id="install">Install</h2>
		<p>The setup takes one import and one registration call.</p>
		<h2 id="verify">Verify</h2>
		<p>Run the example app; the first screen should list your projects.</p>
	</DocsLayout>
</Story>

<Story name="WithToc" asChild>
	<DocsLayout {site} page={site.pages.install} {toc}>
		<p>Add the dependency, then register the global client in your app entry point.</p>
		<h2 id="install">Install</h2>
		<p>The setup takes one import and one registration call.</p>
		<h2 id="verify">Verify</h2>
		<p>Run the example app; the first screen should list your projects.</p>
	</DocsLayout>
</Story>