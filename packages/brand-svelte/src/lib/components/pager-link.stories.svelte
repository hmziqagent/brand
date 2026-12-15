<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import PagerLink from './pager-link.svelte'

	const { Story } = defineMeta({ title: 'Content/Pager link', component: PagerLink, parameters: { layout: 'centered' } })
</script>

<Story name="Default" asChild>
	<div class="flex gap-8">
		<PagerLink href="#" kind="prev" />
		<PagerLink href="#" kind="next">
			<b class="font-medium text-foreground">Quick Start</b>
		</PagerLink>
	</div>
</Story>
