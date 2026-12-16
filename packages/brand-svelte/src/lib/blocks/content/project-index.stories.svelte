<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ProjectIndex from './project-index.svelte'

	const { Story } = defineMeta({ title: 'Content/Projects/Project index', component: ProjectIndex, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import type { ProjectRow } from '$brand/components/project-rows.svelte'

	const projects: ProjectRow[] = [
		{
			id: 'gpui-starter',
			name: 'gpui-starter',
			symbol: 'Gs',
			preset: 'copper-sweep',
			category: 'Desktop app starter',
			title: 'Start a desktop app with the boring parts done.',
			body: 'Routing, 24 themes, translations, SQLite, keyring, tray and signed updates are built and tested.',
			facts: ['Rust', 'GPUI', 'MIT'],
			topics: ['Rust', 'GPUI', 'Desktop'],
			stars: 2100,
			status: 'Shipped',
		},
		{
			id: 'gpui-query',
			name: 'gpui-query',
			symbol: 'Gq',
			preset: 'mineral-fault',
			category: 'Data loading for GPUI',
			title: 'Load data in GPUI apps without writing the plumbing.',
			body: 'Typed keys, one shared cache and refetch in the background.',
			facts: ['Rust', 'GPUI', 'MIT / Apache-2.0'],
			topics: ['Rust', 'GPUI', 'Async'],
			stars: 1240,
			forks: 86,
			status: 'Shipped',
		},
		{
			id: 'tunnel',
			name: 'tunnel',
			symbol: 'Tn',
			preset: 'liquid-chrome',
			category: 'Share from your computer',
			title: 'A public link for a folder on your computer.',
			body: 'One command puts a folder at a public link. Stop it, and the link is gone.',
			facts: ['Rust', 'CLI', 'MIT / Apache-2.0'],
			topics: ['Rust', 'CLI', 'Networking'],
			stars: 842,
		},
		{
			id: 'awake',
			name: 'awake',
			symbol: 'Aw',
			preset: 'folded-foil',
			category: 'Keep a computer awake',
			title: 'Keep the computer awake while the work runs.',
			body: 'Wrap a backup, a build or a long download, and the machine stays awake until it ends.',
			facts: ['Rust', 'CLI', 'MIT / Apache-2.0'],
			topics: ['CLI'],
			stars: 96,
			status: 'Building',
		},
	]
</script>

<Story name="Default" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-12">
		<ProjectIndex title="Projects" lede="Tools built to be picked up and finished by someone else." {projects} href={(p) => `#${p.id}`} />
	</div>
</Story>