<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import BlogIndex from '$brand/blocks/content/blog-index.svelte';
	import { topicTone, topics } from '#lib/example.js';

	let { data } = $props();

	const items = $derived(data.posts.map((p) => ({ ...p.metadata, href: p.href })));
</script>

<SiteHead theme={false}
	site="blog"
	title="Blog — svelte-app"
	description="Example posts, written in Markdown through the kit's blocks."
	url="https://example.com/blog"
	canonical={false}
/>

<BlogIndex posts={items} {topics} tone={topicTone}>
	{#snippet title()}The <span class="whitespace-nowrap">example</span> blog{/snippet}
</BlogIndex>
