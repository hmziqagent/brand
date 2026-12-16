<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FeedbackWidget from './feedback-widget.svelte'

	const { Story } = defineMeta({ title: 'Custom/Feedback widget', component: FeedbackWidget, parameters: { layout: 'padded' } })
</script>

<script lang="ts">
	let last = $state('')
</script>

<Story name="Default" asChild>
	<div class="max-w-md"><FeedbackWidget /></div>
</Story>

<Story name="With callback" asChild>
	<div class="flex max-w-md flex-col gap-4">
		<FeedbackWidget onfeedback={(detail) => (last = `${detail.value} on ${detail.path ?? ''}`)} />
		{#if last}<p class="text-sm text-muted-foreground">Last vote: {last}</p>{/if}
	</div>
</Story>

<Story name="Already voted" asChild>
	<div class="max-w-md"><FeedbackWidget value="yes" /></div>
</Story>