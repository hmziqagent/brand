<script lang="ts">
	import PostArticle from '$brand/blocks/content/post-article.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import site from '#lib/site.js';

	let { data } = $props();

	const entry = $derived(data.entry);
	const url = $derived(`${site.url.replace(/\/+$/, "")}${data.item.href ?? `/blog/${entry.slug}`}`);
</script>

<PostArticle
	post={data.item}
	{url}
	toc={data.toc}
	back={{ label: 'All posts', href: localizeHref('/blog') }}
	tagHref={(tag: string) => localizeHref(`/tags/${encodeURIComponent(tag)}`)}
	topicHref={(topic: string) => localizeHref(`/category/${encodeURIComponent(topic)}`)}
	related={data.related}
	prev={data.prev}
	next={data.next}
	newsletter={false}
>
	{#snippet children()}<entry.Content />{/snippet}
</PostArticle>
