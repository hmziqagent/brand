<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ConsentBanner from './consent-banner.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Consent banner',
		component: ConsentBanner,
		parameters: { layout: 'fullscreen' },
	})
</script>

<Story name="Card" asChild>
	<div class="relative min-h-[30rem] p-6"><ConsentBanner floating={false} class="absolute start-6 bottom-6" /></div>
</Story>

<Story name="Bar" asChild>
	<div class="relative flex min-h-[20rem] flex-col justify-end"><ConsentBanner variant="bar" /></div>
</Story>

<Story name="Plain labels" asChild>
	<div class="relative min-h-[20rem] p-6"><ConsentBanner floating={false} class="absolute start-6 bottom-6" title={false} kinds={[{ id: "analytics", label: "Analytics", body: "Counts visits." }]} lede="This site uses analytics to understand how content performs." labels={{ decline: "Decline", accept: "Accept" }} /></div>
</Story>

<Story name="Notice" asChild>
	<div class="relative min-h-[20rem] p-6"><ConsentBanner mode="notice" floating={false} storageKey="storybook-consent-notice" policy="/privacy" class="absolute start-6 bottom-6" /></div>
</Story>

<Story name="Choices" asChild>
	<div class="relative min-h-[34rem] p-6"><ConsentBanner floating={false} storageKey="storybook-consent-choices" policy="/privacy" kinds={[{ id: "analytics", label: "Analytics", body: "Counts visits so we can see which pages help." }, { id: "media", label: "Embeds", body: "Loads videos and posts from other sites." }]} class="absolute start-6 bottom-6" /></div>
</Story>
