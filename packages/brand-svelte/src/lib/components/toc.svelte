<script lang="ts">
	import RailNav from "./rail-nav.svelte";
	import type { TocProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		current,
		numbered = false,
		class: className,
		...rest
	}: TocProps & { class?: string } = $props();
</script>

<RailNav {items} {current} {numbered} data-slot="toc" class={className} {...rest}/>
