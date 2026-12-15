<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import InlineConfirm from './inline-confirm.svelte'

	const { Story } = defineMeta({
		title: 'App/Actions/Inline confirm',
		component: InlineConfirm,
		parameters: { layout: 'centered' },
	})
</script>

<script lang="ts">
	import { Button } from '$brand/ui/button/index.js'
</script>

{#snippet removeTrigger({ open }: { open: () => void })}
	<Button type="button" variant="outline" size="sm" onclick={open}>Remove</Button>
{/snippet}

{#snippet customConfirm({ confirm, cancel }: { confirm: () => void; cancel: () => void })}
	<span class="text-sm">Delete the export and its history?</span>
	<Button type="button" size="sm" variant="destructive" onclick={confirm}>Delete</Button>
	<Button type="button" size="sm" variant="ghost" onclick={cancel}>Keep</Button>
{/snippet}

<Story name="Inline, destructive" asChild>
	<InlineConfirm trigger={removeTrigger} onConfirm={() => {}} destructive />
</Story>

<Story name="Inline, neutral" asChild>
	<InlineConfirm trigger={removeTrigger} onConfirm={() => {}} />
</Story>

<Story name="Inline, custom confirm" asChild>
	<InlineConfirm trigger={removeTrigger} confirm={customConfirm} onConfirm={() => {}} />
</Story>
