<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import Banner from './banner.svelte'
	import { Button } from '$brand/ui/button/index.js'
	import Info from '@lucide/svelte/icons/info'
	import Megaphone from '@lucide/svelte/icons/megaphone'

	const { Story } = defineMeta({
		title: 'Custom/Banner',
		component: Banner,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Card" asChild>
	<div class="p-6">
		<Banner title="Analytics are always on" dismissible>
			{#snippet icon()}<Info class="lucide" aria-hidden="true" />{/snippet}
			We count page reads to keep the app fast. Nothing is sold or shared.
			{#snippet actions({ dismiss })}
				<Button size="sm" onclick={dismiss}>Got it</Button>
				<Button size="sm" variant="link" href="/privacy">Privacy policy</Button>
			{/snippet}
		</Banner>
	</div>
</Story>

<Story name="Bar" asChild>
	<div class="relative flex min-h-[16rem] flex-col justify-end">
		<Banner variant="bar" title="New: offline packs" description="Download a surah once and read it anywhere." dismissible>
			{#snippet icon()}<Megaphone class="lucide" aria-hidden="true" />{/snippet}
			{#snippet actions()}<Button size="sm" variant="outline" href="/downloads">See downloads</Button>{/snippet}
		</Banner>
	</div>
</Story>

<Story name="Inline" asChild>
	<div class="max-w-xl p-6">
		<Banner title="Your trial ends in 3 days" description="Pick a plan to keep your projects." class="max-w-none">
			{#snippet actions()}<Button size="sm">Choose a plan</Button>{/snippet}
		</Banner>
	</div>
</Story>

<Story name="Floating start" asChild>
	<div class="relative min-h-[24rem]">
		<Banner floating placement="start" title="Saved for offline" description="This page now opens without a connection." dismissible />
	</div>
</Story>

<Story name="One action" asChild>
	<div class="p-6">
		<Banner title="Cookies keep you signed in" description="They are essential, so they are always on.">
			{#snippet actions({ dismiss })}<Button size="sm" onclick={dismiss}>Got it</Button>{/snippet}
		</Banner>
	</div>
</Story>

<Story name="No actions with dismiss" asChild>
	<div class="p-6">
		<Banner description="Maintenance tonight from 02:00 to 03:00 UTC." dismissible />
	</div>
</Story>

<Story name="Persisted" asChild>
	<div class="p-6">
		<Banner persist="storybook-banner-demo" title="Dismiss me, then reload" description="The dismissal is stored under storybook-banner-demo, and other tabs hide it too." dismissible />
	</div>
</Story>

<Story name="Long text at 320" asChild>
	<div class="w-80 p-4">
		<Banner title="https://example.com/a/very/long/path/that/never/breaks/anywhere/at/all" description="Averyveryverylongwordwithoutanybreakopportunitiesthatwouldoverflowthecolumn and more text." dismissible>
			{#snippet actions()}<Button size="sm">Continue</Button>{/snippet}
		</Banner>
	</div>
</Story>
