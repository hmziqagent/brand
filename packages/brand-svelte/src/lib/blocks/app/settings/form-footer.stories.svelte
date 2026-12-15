<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FormFooter from './form-footer.svelte'

	const { Story } = defineMeta({ title: 'App/Settings', component: FormFooter })
</script>

<script lang="ts">
	import { Button } from '$brand/ui/button/index.js'
</script>

<Story name="Form footer" asChild>
	<div class="max-w-2xl rounded-card border border-border bg-background">
		<FormFooter>
			{#snippet status()}Unsaved changes{/snippet}
			{#snippet actions()}
				<Button type="submit">Save changes</Button>
			{/snippet}
		</FormFooter>
	</div>
</Story>

<Story name="Form footer, with error" asChild>
	<div class="max-w-2xl rounded-card border border-border bg-background">
		<FormFooter error="We couldn't save your changes. Try again.">
			{#snippet actions()}
				<Button type="submit">Save changes</Button>
			{/snippet}
		</FormFooter>
	</div>
</Story>
