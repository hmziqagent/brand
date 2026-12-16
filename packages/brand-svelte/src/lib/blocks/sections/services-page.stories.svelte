<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ServicesPage from './services-page.svelte'

	const { Story } = defineMeta({ title: 'Sections/Services page', component: ServicesPage, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import { providers as providerCatalog } from '$brand/blocks/sections/stories-data-features.js'

	const sections = [
		{
			id: 'design',
			title: 'Design',
			accent: 'Design',
			lede: 'Screens you can click through before a line of app code exists.',
			paragraphs: [
				'Every engagement starts with real screens in the real product shell, not slide decks. You open them on your own phone and comment on the exact button that misbehaves.',
				'The design system comes with the work: type, colour and spacing tokens the next engineer can keep using.',
			],
			items: providerCatalog.slice(0, 4),
		},
		{
			id: 'build',
			title: 'Build',
			lede: 'A working build every week, with a short written update.',
			paragraphs: ['The engineer on your first call writes your code. Each build lands with notes on what changed and what is next.'],
			items: providerCatalog.slice(4, 8),
		},
	]
</script>

<Story name="Default" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-12">
		<ServicesPage title="Services" accent="Services" lede="Fixed-scope projects or a monthly retainer." {sections} />
	</div>
</Story>