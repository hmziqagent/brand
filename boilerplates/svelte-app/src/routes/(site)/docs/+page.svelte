<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import DocsReference from '$brand/blocks/content/docs-reference.svelte';

	let { data } = $props();
</script>

<SiteHead site="svelte-app" title="Docs · svelte-app" description="Example docs, written in Markdown through the kit's blocks." url="https://example.com/docs" canonical={false} />

<DocsReference site={data.site} here="/docs" prefix="docs" offset={64} />
