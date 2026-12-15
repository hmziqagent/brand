<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import LocaleSwitcher from './locale-switcher.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Locale Switcher',
		component: LocaleSwitcher,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Default" asChild>
	<div class="flex justify-end p-6">
		<LocaleSwitcher path="/docs/intro" />
	</div>
</Story>

<Story name="Arabic page" asChild>
	<div class="flex justify-end p-6">
		<LocaleSwitcher path="/docs/intro" locale="ar" />
	</div>
</Story>
