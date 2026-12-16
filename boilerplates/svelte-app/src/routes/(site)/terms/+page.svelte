<script lang="ts">
	import LegalPage from '$brand/blocks/content/legal-page.svelte';
	import { legalDocs } from '#lib/pages.js';
</script>

<LegalPage docs={[...legalDocs()].reverse()} class="[--pages-top:4rem]" />
