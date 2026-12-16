<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ProjectDetail from './project-detail.svelte'

	const { Story } = defineMeta({ title: 'Content/Projects/Project detail', component: ProjectDetail, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import type { ProjectRow } from '$brand/components/project-rows.svelte'

	const project: ProjectRow = {
		id: 'tunnel',
		name: 'tunnel',
		symbol: 'Tn',
		preset: 'liquid-chrome',
		category: 'Share from your computer',
		title: 'A public link for a folder on your computer.',
		body: 'One command puts a folder at a public link. Stop it, and the link is gone.',
		facts: ['Rust', 'CLI', 'MIT / Apache-2.0'],
		stars: 842,
		forks: 31,
		lastCommit: '2026-07-30',
		topics: ['Rust', 'CLI', 'Networking'],
		status: 'Shipped',
		kind: 'Command-line tool',
		language: 'Rust',
		links: [
			{ label: 'Repository', href: '#', external: true },
			{ label: 'Documentation', href: '#' },
		],
		panel: {
			kind: 'terminal',
			title: 'tunnel',
			lines: [
				['cmd', 'cargo install tunnel'],
				['cmd', 'tunnel ./dist'],
				['step', 'Sharing', './dist'],
				['ok', 'Live. Ctrl+C takes it down.'],
			],
		},
	}
</script>

<Story name="With panel and body" asChild>
	<div class="mx-auto max-w-[52rem] px-6 py-12">
		<ProjectDetail {project} back={{ label: 'All projects', href: '#' }}>
			<p>tunnel binds a local folder to a short-lived public address. The link only exists while the process runs, so closing the terminal is the whole off switch.</p>
		</ProjectDetail>
	</div>
</Story>