<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import LocalizedHead from './localized-head.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Localized Head',
		component: LocalizedHead,
	})
</script>

<Story name="Default" asChild>
	<LocalizedHead path="/pricing" url="https://brand.example" />
</Story>
