<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import LocaleSuggest from './locale-suggest.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Locale Suggest',
		component: LocaleSuggest,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Default" asChild>
	<div class="relative flex min-h-[16rem] flex-col justify-end">
		<LocaleSuggest path="/docs/intro" />
	</div>
</Story>
