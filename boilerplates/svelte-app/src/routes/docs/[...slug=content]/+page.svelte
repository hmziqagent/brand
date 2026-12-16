<script lang="ts">
	import Prose from '$brand/blocks/site/prose.svelte';

	let { data } = $props();

	const entry = $derived(data.entry);
</script>

<Prose copy><entry.Content /></Prose>
