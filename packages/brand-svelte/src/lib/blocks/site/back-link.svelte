<script lang="ts">
	import { brandkit_common_back } from "$paraglide/messages/brandkit_common_back.js";
	import PagerLink from "$brand/components/pager-link.svelte";
	import type { BackLinkProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAnchorAttributes } from "svelte/elements";

	let {
		href,
		label,
		labels,
		class: className,
		...rest
	}: BackLinkProps & Omit<HTMLAnchorAttributes, keyof BackLinkProps> & { class?: string } = $props();

	const text = $derived(label ?? labels?.back ?? brandkit_common_back());
</script>

<PagerLink {href} kind="prev" label={text} data-slot="back-link" class={className} {...rest} />
