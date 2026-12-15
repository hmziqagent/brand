<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ButtonLink from './button-link.svelte'
	import DiagonalHatch from '$brand/components/diagonal-hatch.svelte'
	import HeroShell from './hero-shell.svelte'
	import HeroTitle from './hero-title.svelte'
	import HeroLede from './hero-lede.svelte'
	import HeroActions from './hero-actions.svelte'

	const { Story } = defineMeta({ title: 'Site/Hero shell', component: HeroShell, parameters: { layout: 'fullscreen' } })
</script>

<Story name="Default" asChild>
	<HeroShell class="py-16">
		{#snippet heading()}<HeroTitle>Free Rust tools, finished before they ship.</HeroTitle>{/snippet}
		{#snippet lede()}<HeroLede>Open-source software made by one person.</HeroLede>{/snippet}
		{#snippet actions()}
			<HeroActions><ButtonLink href="#" size="lg" class="px-6">Browse the projects</ButtonLink></HeroActions>
		{/snippet}
	</HeroShell>
</Story>

<Story name="Reading scrim" asChild>
	<HeroShell class="py-16" scrim="reading">
		{#snippet stage()}<DiagonalHatch />{/snippet}
		{#snippet heading()}<HeroTitle>Left over the hatch, flipped in Arabic.</HeroTitle>{/snippet}
		{#snippet lede()}<HeroLede>The scrim follows the reading direction.</HeroLede>{/snippet}
		{#snippet aside()}<div class="hidden rounded-card border p-6 text-sm text-muted-foreground md:block">Aside</div>{/snippet}
	</HeroShell>
</Story>
