<script lang="ts">
	import Container from '$brand/blocks/site/container.svelte';
	import PageIntro from '$brand/blocks/site/page-intro.svelte';

	let { data } = $props();
</script>

<section class="pt-16 pb-32 md:pt-24">
	<Container size="wide">
		<PageIntro title="Categories" lede="Posts grouped by category." />
		<ul class="mt-12 flex flex-col border-t">
			{#each data.categories as item (item.category)}
				<li class="border-b">
					<a href={item.href} class="group flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
						<span class="font-medium decoration-brand-ink decoration-1 underline-offset-4 group-hover:underline">{item.category}</span>
						<span class="ms-auto text-sm text-muted-foreground">{item.count}</span>
					</a>
				</li>
			{/each}
		</ul>
	</Container>
</section>
