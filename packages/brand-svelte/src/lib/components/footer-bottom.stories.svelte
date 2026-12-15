<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FooterBottom from './footer-bottom.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Footer bottom',
		component: FooterBottom,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Default" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-16">
		<FooterBottom>
			{#snippet legal()}Made by a small team.{/snippet}
		</FooterBottom>
	</div>
</Story>
