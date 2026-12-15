<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import WindowChrome from './window-chrome.svelte'
	import { Button } from '$brand/ui/button/index.js'

	const { Story } = defineMeta({
		title: 'Custom/Window chrome',
		component: WindowChrome,
		parameters: { layout: 'padded' },
	})
</script>

<Story name="Default" asChild>
	<div class="max-w-xl overflow-hidden rounded-card border">
		<WindowChrome title="notes.md">
			{#snippet actions()}
				<Button variant="ghost" size="sm">Preview</Button>
			{/snippet}
		</WindowChrome>
	</div>
</Story>
