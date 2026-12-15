<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import DocsReference from '$brand/blocks/content/docs-reference.svelte';

	let { data } = $props();

	const page = $derived(data.site.pages[data.site.start]);
</script>

<SiteHead
	site="svelte-app"
	title={`${page.title} · svelte-app docs`}
	description={page.desc ?? 'Example docs page.'}
	url={`https://example.com/docs/${page.key}`}
	canonical={false}
/>

{#key data.site.start}
	<DocsReference site={data.site} here="/docs" prefix="docs" offset={64} />
{/key}
