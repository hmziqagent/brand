<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ProjectCard from './project-card.svelte'

	const { Story } = defineMeta({ title: 'Custom/Project card', component: ProjectCard, parameters: { layout: 'padded' } })
</script>

<script lang="ts">
	import type { ProjectRow } from './project-rows.svelte'

	const full: ProjectRow = {
		id: 'gpui-query',
		name: 'gpui-query',
		symbol: 'Gq',
		preset: 'mineral-fault',
		category: 'Data loading for GPUI',
		title: 'Load data in GPUI apps without writing the plumbing.',
		body: 'Typed keys, one shared cache and refetch in the background. A write shows at once and rolls back if the server says no.',
		facts: ['Rust', 'GPUI', 'MIT / Apache-2.0'],
		href: '#gpui-query',
		stars: 1240,
		forks: 86,
		lastCommit: '2026-08-14',
		topics: ['Rust', 'GPUI', 'Async', 'Cache', 'SQLite'],
		status: 'Shipped',
		links: [
			{ label: 'Repository', href: '#', external: true },
			{ label: 'Documentation', href: '#' },
		],
	}

	const minimal: ProjectRow = {
		id: 'wake',
		name: 'wake',
		symbol: 'Aw',
		preset: 'folded-foil',
		category: 'Keep a computer awake',
		title: 'Keep the computer awake while the work runs.',
		body: 'Wrap a backup, a build or a long download, and the machine stays awake until it ends.',
		facts: ['Rust', 'CLI', 'MIT'],
	}
</script>

<Story name="Full" asChild>
	<div class="max-w-md"><ProjectCard project={full} /></div>
</Story>

<Story name="Minimal" asChild>
	<div class="max-w-md"><ProjectCard project={minimal} /></div>
</Story>