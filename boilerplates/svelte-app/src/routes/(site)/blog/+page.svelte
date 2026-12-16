<script lang="ts">
	import BlogIndex from '$brand/blocks/content/blog-index.svelte';

	let { data } = $props();
</script>

<BlogIndex posts={data.posts} topics={data.topics}>
	{#snippet title()}The <span class="whitespace-nowrap">example</span> blog{/snippet}
</BlogIndex>
