<script lang="ts">
	import Container from '$brand/blocks/site/container.svelte';
	import PageIntro from '$brand/blocks/site/page-intro.svelte';
	import PostList from '$brand/blocks/content/post-list.svelte';

	let { data } = $props();
</script>

<section class="pt-16 pb-32 md:pt-24">
	<Container size="wide">
		<PageIntro title={data.category} lede="Posts in this category." />
		<div class="mt-12">
			<PostList posts={data.posts} />
		</div>
	</Container>
</section>
