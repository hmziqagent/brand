<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import TweaksPanel from './tweaks-panel.svelte'
	import type { TweaksConfig } from '@hmziqrs/brand-core/tweaks'

	const { Story } = defineMeta({
		title: 'Custom/Tweaks panel',
		component: TweaksPanel,
		parameters: { layout: 'centered' },
	})

	const config: TweaksConfig = {
		fields: [
			{
				key: 'density',
				kind: 'segmented',
				label: 'Density',
				options: [
					{ value: 'comfortable', label: 'Comfortable' },
					{ value: 'compact', label: 'Compact' },
				],
			},
			{ key: 'glow', kind: 'slider', label: 'Glow', min: 0, max: 100, step: 5 },
			{ key: 'reduceMotion', kind: 'toggle', label: 'Reduce motion' },
			{
				key: 'accent',
				kind: 'color',
				label: 'Accent',
				options: [
					{ value: 'var(--blue)', label: 'Blue' },
					{ value: 'var(--green)', label: 'Green' },
					{ value: 'var(--red)', label: 'Red' },
				],
			},
		],
		defaults: { density: 'comfortable', glow: 40, reduceMotion: false, accent: 'var(--blue)' },
	}
</script>

<script lang="ts">
	let picked = $state('Nothing picked yet.')
</script>

<Story name="Default" asChild>
	<div class="flex w-full max-w-sm flex-col gap-4">
		<TweaksPanel {config} onchange={(state) => (picked = JSON.stringify(state))} />
		<p class="text-sm text-muted-foreground">{picked}</p>
	</div>
</Story>