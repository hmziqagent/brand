<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FieldRow from './field-row.svelte'

	const { Story } = defineMeta({ title: 'App/Settings', component: FieldRow })
</script>

<script lang="ts">
	import { Input } from '$brand/ui/input/index.js'
	import { Switch } from '$brand/ui/switch/index.js'
</script>

<Story name="Field row" asChild>
	<div class="max-w-md bg-background">
		<FieldRow>
			{#snippet label()}Name{/snippet}
			{#snippet description()}Shown next to anything you change.{/snippet}
			{#snippet control({ id, describedBy })}
				<Input {id} name="name" value="Maya Fernandes" aria-describedby={describedBy} />
			{/snippet}
		</FieldRow>
	</div>
</Story>

<Story name="Field row, horizontal" asChild>
	<div class="max-w-2xl bg-background">
		<FieldRow orientation="horizontal">
			{#snippet label()}Weekly summary email{/snippet}
			{#snippet description()}Every Monday, with the week’s numbers.{/snippet}
			{#snippet control({ id, describedBy })}
				<Switch {id} name="weekly" checked={true} aria-describedby={describedBy} />
			{/snippet}
		</FieldRow>
	</div>
</Story>

<Story name="Field row, with error" asChild>
	<div class="max-w-md bg-background">
		<FieldRow>
			{#snippet label()}Name{/snippet}
			{#snippet description()}Shown next to anything you change.{/snippet}
			{#snippet error()}Enter a name.{/snippet}
			{#snippet control({ id, describedBy })}
				<Input {id} name="name" value="" aria-invalid={true} aria-describedby={describedBy} />
			{/snippet}
		</FieldRow>
	</div>
</Story>
