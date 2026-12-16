<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import SearchModal from './search-modal.svelte'
	import { Button } from '$brand/ui/button/index.js'
	import { Kbd } from '$brand/ui/kbd/index.js'
	import type { CommandPaletteItem } from '@hmziqrs/brand-core/data'

	const { Story } = defineMeta({
		title: 'Custom/Search modal',
		component: SearchModal,
		parameters: { layout: 'centered' },
	})

	const items: CommandPaletteItem[] = [
		{
			id: 'install',
			title: 'Install the cli',
			excerpt: 'One command sets up the tunnel on your machine.',
			kind: 'Guide',
			meta: '4 min',
			keywords: ['setup', 'download'],
		},
		{
			id: 'changelog',
			title: 'Changelog',
			subtitle: 'What changed in every release',
			kind: 'Page',
			keywords: ['releases', 'versions'],
		},
		{
			id: 'theme',
			title: 'Switch light and dark',
			excerpt: 'Your choice is saved on this device.',
			kind: 'Command',
			shortcut: ['⌘', 'D'],
		},
	]
</script>

<script lang="ts">
	let open = $state(false)
	let loadingOpen = $state(true)
	let query = $state('')
	let picked = $state('Nothing picked yet.')

	const filtered = $derived(
		query.trim() === ''
			? items
			: items.filter((item) =>
					[item.title, item.subtitle ?? '', item.excerpt ?? '', item.meta ?? '', item.kind ?? ''].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
				),
	)

	function onQuery(value: string) {
		query = value
	}
</script>

<Story name="Dialog" asChild>
	<div class="flex flex-col gap-4">
		<Button variant="outline" onclick={() => (open = true)} class="gap-3 text-muted-foreground">Search<span class="flex gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd></span></Button>
		<p class="text-sm text-muted-foreground">{picked}</p>
		<SearchModal bind:open {query} results={filtered} onquery={onQuery} onselect={(item) => (picked = item.title)} />
	</div>
</Story>

<Story name="Loading" asChild>
	<div class="flex flex-col gap-2">
		<p class="text-sm text-muted-foreground">Results are still loading.</p>
		<SearchModal bind:open={loadingOpen} loading results={[]} />
	</div>
</Story>