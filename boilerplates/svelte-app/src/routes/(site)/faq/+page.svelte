<script lang="ts">
	import FaqPage from '$brand/blocks/content/faq-page.svelte';
	import { faqIntro } from '#lib/pages.js';
	import { faqEntries } from '#lib/example.js';

	const data = { intro: faqIntro(), entries: faqEntries };
</script>

<FaqPage {data} class="[--pages-top:4rem]" />
