<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import SegmentedMeter from './segmented-meter.svelte'

	const { Story } = defineMeta({
		title: 'App/Metrics/Segmented meter',
		component: SegmentedMeter,
		parameters: { layout: 'padded' },
	})
</script>

<script lang="ts">
	const segments = [
		{ label: 'Images', value: 3.2, tone: 'primary' as const },
		{ label: 'Video', value: 4.1, tone: 'warning' as const },
		{ label: 'Other', value: 0.9, tone: 'muted' as const },
	]
</script>

{#snippet legend()}
	{#each segments as segment, i (i)}
		<span class="inline-flex items-center gap-2">
			<span class="size-3 rounded-full {segment.tone === 'primary' ? 'bg-primary' : segment.tone === 'warning' ? 'bg-warning' : 'bg-muted-foreground/40'}" aria-hidden="true"></span>
			{segment.label} {segment.value} GB
		</span>
	{/each}
{/snippet}

<Story name="Segmented, with legend" asChild>
	<div class="max-w-md bg-background px-4 py-4">
		<SegmentedMeter label="Storage" used={8.2} limit={10} unit="GB" resetsOn="Resets on 1 June" {segments} {legend} />
	</div>
</Story>

<Story name="Segmented, over the limit" asChild>
	<div class="max-w-md bg-background px-4 py-4">
		<SegmentedMeter label="Storage" used={10.6} limit={10} unit="GB" segments={[{ value: 6 }, { value: 4.6, tone: 'destructive' }]} />
	</div>
</Story>

<Story name="Segmented, no limit" asChild>
	<div class="max-w-md bg-background px-4 py-4">
		<SegmentedMeter label="Exports" used={42} limit={null} unit="files" />
	</div>
</Story>
