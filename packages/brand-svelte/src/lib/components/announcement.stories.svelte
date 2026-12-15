<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import Announcement from './announcement.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Announcement',
		component: Announcement,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Default" asChild>
	<Announcement announcement={{ text: 'Version 2 is out: offline packs and a faster search', href: '#', id: 'storybook-v2' }} storageKey="storybook-announce" />
</Story>

<Story name="Page view only" asChild>
	<Announcement announcement={{ text: 'No id, so closing it lasts until the next page view', href: '#' }} />
</Story>

<Story name="Long text at 320" asChild>
	<div class="w-80"><Announcement announcement={{ text: 'A very long announcement that has to truncate inside the pill on a narrow phone screen', href: '#' }} /></div>
</Story>
