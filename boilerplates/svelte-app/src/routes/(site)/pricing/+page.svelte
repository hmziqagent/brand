<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import PricingPage from '$brand/blocks/site/pricing-page.svelte';
	import { pricing } from '#lib/example.js';
</script>

<SiteHead site="svelte-app" title="Pricing · svelte-app" description="Plans side by side. Example content." url="https://example.com/pricing" canonical={false} />

<PricingPage {...pricing} class="[--pricing-top:4rem]" />
