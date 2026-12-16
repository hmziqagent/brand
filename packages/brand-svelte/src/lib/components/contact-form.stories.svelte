<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ContactForm from './contact-form.svelte'
	import type { ContactConfig } from '@hmziqrs/brand-core/vocabulary'

	const { Story } = defineMeta({
		title: 'Custom/Contact form',
		component: ContactForm,
		parameters: { layout: 'centered' },
	})

	const config: ContactConfig = {
		action: '/api/contact',
		turnstile: { sitekey: '1x00000000000000000000AA' },
	}
</script>

<script lang="ts">
	let sent = $state('Nothing sent yet.')
</script>

<Story name="Default" asChild>
	<div class="flex w-full max-w-md flex-col gap-4">
		<ContactForm {config} fields={{ subject: true }} onsubmitted={(detail) => (sent = JSON.stringify(detail))} />
		<p class="text-sm text-muted-foreground">{sent}</p>
	</div>
</Story>

<Story name="Minimal" asChild>
	<ContactForm config={{ action: '/api/contact' }} fields={{ name: false }} />
</Story>