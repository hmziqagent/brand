<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import PostArticle from '$brand/blocks/content/post-article.svelte';
	import { headingsOf } from '#lib/content.js';
	import { author, site, topicTone } from '#lib/example.js';

	let { data } = $props();

	const { entry } = $derived(data);
	const toc = $derived(headingsOf(entry.body));
	const url = $derived(`${site.url}/blog/${entry.slug}`);
	const related = $derived(data.related.map((p) => ({ ...p.metadata, href: p.href })));
</script>

<SiteHead theme={false} site="blog" title={`${entry.metadata.title} — svelte-app`} description={entry.metadata.summary ?? 'An example post.'} {url} canonical={false} />

<PostArticle
	post={entry.metadata}
	{url}
	{toc}
	author={{ name: entry.metadata.author ?? author.name, symbol: author.symbol }}
	back={{ label: 'All posts', href: '/blog' }}
	tone={topicTone}
	{related}
	relatedTitle="More from the blog"
	newsletter={false}
>
	{#snippet children()}<entry.Content />{/snippet}
</PostArticle>
