<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FaqDocument from './faq-document.svelte'

	const { Story } = defineMeta({ title: 'Content/FAQ document', component: FaqDocument, parameters: { layout: 'padded' } })
</script>

<script lang="ts">

	import type { FaqDocumentData } from '@hmziqrs/brand-core/faq-document'

	const faqData: FaqDocumentData = {
  title: "Frequently asked questions",
  accent: "asked questions",
  entries: [
    { id: "free", q: "Is it free to use?", a: "Yes. The kit is MIT licensed." },
    { id: "install", q: "How do I install it?", a: "Add the package and import the pieces you need." },
  ],
};
</script>

<Story name="Default" asChild>
	<div class="px-6 py-12">
		<FaqDocument data={faqData} />
	</div>
</Story>
