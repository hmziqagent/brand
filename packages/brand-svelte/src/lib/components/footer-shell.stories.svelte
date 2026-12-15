<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FooterShell from './footer-shell.svelte'
	import FooterBrand from './footer-brand.svelte'
	import FooterColumns from './footer-columns.svelte'
	import { footerColumns } from '$brand/blocks/sections/stories-data.js'

	const { Story } = defineMeta({
		title: 'Custom/Footer shell',
		component: FooterShell,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Default" asChild>
	<FooterShell>
		{#snippet brand()}<FooterBrand site="acme" maker="by Acme" />{/snippet}
		{#snippet columns()}<FooterColumns columns={footerColumns} />{/snippet}
		{#snippet legal()}Made by a small team.{/snippet}
	</FooterShell>
</Story>
