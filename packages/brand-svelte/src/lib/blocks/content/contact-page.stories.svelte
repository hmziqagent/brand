<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ContactPage from './contact-page.svelte'

	const { Story } = defineMeta({ title: 'Content/Contact page', component: ContactPage, parameters: { layout: 'padded' } })
</script>

<script lang="ts">

	import type { ContactPageData } from '@hmziqrs/brand-core/contact-page'

	const contactData: ContactPageData = {
  title: "Contact us",
  accent: "us",
  paragraphs: ["Questions about the kit, a bug, or a project you want to talk through? Pick the channel that fits."],
  channels: [
    { name: "Email", href: "mailto:hello@example.com", value: "hello@example.com", primary: true, copyText: "hello@example.com" },
    { name: "GitHub", href: "https://github.com/example/kit", value: "example/kit", platform: "github", external: true },
  ],
  elsewhere: [{ label: "Newsletter", href: "/newsletter" }],
};
</script>

<Story name="Default" asChild>
	<div class="px-6 py-12">
		<ContactPage data={contactData} />
	</div>
</Story>
