<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import Testimonials from './testimonials.svelte'

	const { Story } = defineMeta({ title: 'Sections/Testimonials', component: Testimonials, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import type { TestimonialItem } from '@hmziqrs/brand-core/data'

	const items: TestimonialItem[] = [
		{
			quote: 'The weekly build made review easy. I commented on a screen on Monday and the fix was in Friday’s build.',
			name: 'Adaeze Okafor',
			role: 'Founder',
			company: 'Northwind Studio',
			rating: 5,
		},
		{
			quote: 'It still holds up after the third feature. The tokens and spacing survived every change we made.',
			name: 'Jonas Lindqvist',
			role: 'CTO',
			company: 'Fjord Labs',
			rating: 5,
		},
		{
			quote: 'One codebase in both app stores, and it works offline on a train. That was the whole brief.',
			name: 'Mei Chen',
			role: 'Product lead',
			company: 'Railset',
			rating: 4,
		},
	]
</script>

<Story name="Grid" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-12"><Testimonials title="Kind words" lede="Teams who shipped with a weekly build." {items} /></div>
</Story>

<Story name="Featured" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-12"><Testimonials title="Kind words" {items} variant="featured" /></div>
</Story>

<Story name="List" asChild>
	<div class="mx-auto max-w-[52rem] px-6 py-12"><Testimonials title="Kind words" {items} variant="list" /></div>
</Story>