<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import CtaPanel from './cta-panel.svelte'

	const { Story } = defineMeta({ title: 'Content/CTA panel', component: CtaPanel, parameters: { layout: 'padded' } })
</script>

<Story name="Default" asChild>
	<div class="max-w-[46rem] px-6">
		<CtaPanel title="Still stuck?" line="Write to us and we reply within two working days.">
			{#snippet actions()}<a href="/contact" class="underline">Get in touch</a>{/snippet}
		</CtaPanel>
	</div>
</Story>
