<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import LegalPage from '$brand/blocks/content/legal-page.svelte';
	import { privacy, terms } from '#lib/example.js';
</script>

<SiteHead site="svelte-app" title="Privacy policy · svelte-app" description="What this site collects and what it does not. Example content." url="https://example.com/privacy" canonical={false} />

<LegalPage docs={[privacy, terms]} class="[--pages-top:4rem]" />
