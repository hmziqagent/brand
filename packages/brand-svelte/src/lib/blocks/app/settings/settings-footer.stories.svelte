<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import SettingsFooter from './settings-footer.svelte'

	const { Story } = defineMeta({ title: 'App/Settings', component: SettingsFooter })
</script>

<script lang="ts">
	import { Button } from '$brand/ui/button/index.js'
</script>

<Story name="Footer" asChild>
	<div class="max-w-2xl rounded-card border border-border bg-background">
		<SettingsFooter>
			{#snippet actions()}
				<Button type="button" variant="outline">Copy CSS</Button>
				<Button type="button">Reset</Button>
			{/snippet}
		</SettingsFooter>
	</div>
</Story>

<Story name="Footer, with status" asChild>
	<div class="max-w-2xl rounded-card border border-border bg-background">
		<SettingsFooter>
			{#snippet status()}Unsaved changes{/snippet}
			{#snippet actions()}
				<Button type="button">Save changes</Button>
			{/snippet}
		</SettingsFooter>
	</div>
</Story>
