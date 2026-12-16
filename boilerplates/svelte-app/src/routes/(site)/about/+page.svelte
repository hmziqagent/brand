<script lang="ts">
	import AboutEssay from '$brand/blocks/site/about-essay.svelte';
	import { aboutData } from '#lib/example.js';
</script>

<AboutEssay data={aboutData} class="[--company-top:4rem]" />
