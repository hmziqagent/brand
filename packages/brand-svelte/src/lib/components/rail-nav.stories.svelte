<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import RailNav from './rail-nav.svelte'

	const items = [
		{ id: 'install', label: 'Install' },
		{ id: 'quick-start', label: 'Quick start' },
		{ id: 'queries', label: 'Queries', depth: 3 as const },
		{ id: 'persistence', label: 'Persistence' },
	]

	const { Story } = defineMeta({
		title: 'Custom/Rail nav',
		component: RailNav,
		parameters: { layout: 'centered' },
	})
</script>

<Story name="Default" asChild>
	<RailNav {items} current="quick-start" />
</Story>

<Story name="Numbered" asChild>
	<RailNav {items} current="queries" numbered />
</Story>
