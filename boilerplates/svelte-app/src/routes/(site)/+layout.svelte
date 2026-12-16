<script lang="ts">
	import SiteFrame from '#lib/site-frame.svelte';

	let { data, children } = $props();
</script>

<SiteFrame head={data.head} locales={data.locales} docSlugs={data.docSlugs}>{@render children()}</SiteFrame>
