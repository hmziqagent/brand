<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ListRow from './list-row.svelte'

	const { Story } = defineMeta({
		title: 'Custom/List row',
		component: ListRow,
		parameters: { layout: 'padded' },
	})
</script>

<Story name="Default" asChild>
	<div class="max-w-md divide-y rounded-card ring-1 ring-foreground/10">
		<ListRow href="#" class="px-4 py-3">
			{#snippet leading()}<span class="size-2 rounded-full bg-primary"></span>{/snippet}
			{#snippet title()}Release 2.4 is live{/snippet}
			{#snippet meta()}Faster builds and a new theme token set.{/snippet}
			{#snippet actions()}<span class="text-xs text-muted-foreground">09:12</span>{/snippet}
		</ListRow>
		<ListRow class="px-4 py-3">
			{#snippet title()}Your export is ready{/snippet}
			{#snippet actions()}<span class="text-xs text-muted-foreground">08:40</span>{/snippet}
		</ListRow>
	</div>
</Story>
