<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import AboutEssay from '$brand/blocks/site/about-essay.svelte';
	import { aboutData } from '#lib/example.js';
</script>

<SiteHead site="svelte-app" title="About · svelte-app" description="Why this exists and who is behind it. Example content." url="https://example.com/about" canonical={false} />

<AboutEssay data={aboutData} class="[--company-top:4rem]" />
