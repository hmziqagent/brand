<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import InstallBlock from './install-block.svelte'

	const { Story } = defineMeta({ title: 'Content/Docs/Install block', component: InstallBlock })
</script>

<script lang="ts">
	import { installChecks, installs } from './stories-data.js'

	let copied = $state('')
</script>

<Story name="Default" asChild>
	<div class="px-6">
		<InstallBlock commands={installs} items={installChecks} />
	</div>
</Story>

<Story name="With version and docs" asChild>
	<div class="flex flex-col gap-4 px-6">
		<InstallBlock
			commands={installs}
			items={installChecks}
			version="0.12.0"
			docs={{ label: 'Documentation', href: '#' }}
			oncopy={(detail) => (copied = detail.manager + ': ' + detail.command)}
		/>
		{#if copied}<p class="text-sm text-muted-foreground">Copied {copied}</p>{/if}
	</div>
</Story>
