<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import FaqPage from '$brand/blocks/content/faq-page.svelte';
	import { faqData } from '#lib/example.js';
</script>

<SiteHead site="svelte-app" title="FAQ · svelte-app" description="Straight answers, all on one page. Example content." url="https://example.com/faq" canonical={false} />

<FaqPage data={faqData} class="[--pages-top:4rem]" />
