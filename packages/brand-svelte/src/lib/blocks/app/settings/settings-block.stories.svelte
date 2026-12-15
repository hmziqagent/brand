<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import SettingsBlock from './settings-block.svelte'

	const { Story } = defineMeta({ title: 'App/Settings', component: SettingsBlock })
</script>

<script lang="ts">
	import { Button } from '$brand/ui/button/index.js'
</script>

<Story name="Block" asChild>
	<div class="max-w-2xl bg-background">
		<SettingsBlock>
			<div class="px-4 py-4 text-sm sm:px-6">First row</div>
			<div class="border-t border-border px-4 py-4 text-sm sm:px-6">Second row</div>
		</SettingsBlock>
	</div>
</Story>

<Story name="Block, destructive" asChild>
	<div class="max-w-2xl bg-background">
		<SettingsBlock tone="destructive">
			<div class="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
				<span class="text-sm">Deleting can't be undone</span>
				<Button type="button" variant="destructive">Delete this workspace</Button>
			</div>
		</SettingsBlock>
	</div>
</Story>
