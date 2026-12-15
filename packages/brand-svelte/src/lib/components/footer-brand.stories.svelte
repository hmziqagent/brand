<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FooterBrand from './footer-brand.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Footer brand',
		component: FooterBrand,
	})
</script>

<Story name="Default" asChild>
	<div class="px-6 py-16"><FooterBrand site="acme" maker="by Acme" /></div>
</Story>
