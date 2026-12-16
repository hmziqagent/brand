<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import DocsTitle from './docs-title.svelte'

	const { Story } = defineMeta({ title: 'Content/Docs/Title', component: DocsTitle })
</script>

<Story name="Default" asChild>
	<div class="max-w-[46rem] px-6 py-8">
		<DocsTitle
			title="Installation"
			lede="Install gpui-query in a Rust GPUI app: add the crate, register the global QueryClient, and verify your setup with a first query."
			trail={[{ label: 'Docs', href: '/docs' }, { label: 'Getting Started', href: '/docs/getting-started' }, 'Installation']}
			seed="gpui-query"
		/>
	</div>
</Story>