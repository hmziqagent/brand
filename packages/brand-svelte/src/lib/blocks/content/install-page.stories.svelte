<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import InstallPage from './install-page.svelte'

	const { Story } = defineMeta({ title: 'Content/Docs/Install page', component: InstallPage, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import { installChecks, installs, installSteps } from './stories-data.js'
</script>

<Story name="Default" asChild>
	<div class="mx-auto max-w-[52rem] px-6 py-12">
		<InstallPage
			title="Install claude-multi"
			lede="Use the package manager you already have."
			packageName="claude-multi"
			version="0.12.0"
			docs={{ label: 'Documentation', href: '#' }}
			repo={{ label: 'Repository', href: '#', external: true }}
			commands={[...installs]}
			features={installChecks}
			steps={installSteps}
		/>
	</div>
</Story>