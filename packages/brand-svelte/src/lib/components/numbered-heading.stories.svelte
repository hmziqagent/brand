<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import NumberedHeading from './numbered-heading.svelte'

	const { Story } = defineMeta({ title: 'Content/Numbered heading', component: NumberedHeading, parameters: { layout: 'centered' } })
</script>

<Story name="Default" asChild>
	<p class="text-xl font-medium"><NumberedHeading number={12} /> Information we collect</p>
</Story>
