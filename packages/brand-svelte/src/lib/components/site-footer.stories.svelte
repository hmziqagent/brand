<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import SiteFooter from './site-footer.svelte'
	import WashGlow from './wash-glow.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Site footer',
		component: SiteFooter,
		parameters: { layout: 'fullscreen' },
	})

	const columns = [
		{ title: 'Projects', links: [{ label: 'gpui-query', href: '#' }, { label: 'gpui-starter', href: '#' }, { label: 'tunnel', href: '#' }, { label: 'oxiwake', href: '#' }] },
		{ title: 'Read', links: [{ label: 'Writing', href: '#' }, { label: 'How I work', href: '#' }, { label: 'Changelog', href: '#' }] },
		{ title: 'About', links: [{ label: 'hmziq', href: '#' }, { label: 'Contact', href: '#' }, { label: 'Privacy', href: '#' }] },
	]
</script>

<Story name="Columns" asChild>
	<SiteFooter site="freeoxide" tagline="Free Rust tools, finished before they ship." {columns} github="#" x="#" />
</Story>

<Story name="Simple" asChild>
	<SiteFooter variant="simple" site="freeoxide" {columns} github="#" x="#" />
</Story>

<Story name="Minimal" asChild>
	<SiteFooter variant="minimal" site="freeoxide" github="#" />
</Story>

<Story name="Wide over a wash" asChild>
	<SiteFooter site="example" tagline="Data loading for desktop apps: typed keys, one shared cache, refetch in the background." {columns} size="wide" github="#" x="#">
		{#snippet stage()}<WashGlow preset="chalk-dunes" />{/snippet}
	</SiteFooter>
</Story>
