<script lang="ts">
	import PricingPage from '$brand/blocks/site/pricing-page.svelte';
	import { pricing } from '#lib/example.js';
</script>

<PricingPage {...pricing} class="[--pricing-top:4rem]" />
