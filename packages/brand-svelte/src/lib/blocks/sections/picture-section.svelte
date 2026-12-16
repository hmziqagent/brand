<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { PictureSectionProps } from "@hmziqrs/brand-core/props";
	import PictureGrid from "$brand/components/picture-grid.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import SectionHead from "./section-head.svelte";

	let {
		title,
		accent,
		lede,
		actions,
		items,
		href = "#",
		filter,
		children,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PictureSectionProps & {
		actions?: Snippet;
		children?: Snippet;
		class?: string;
	} = $props();
	const uid = $props.id();
const headId = `${uid}-title`;
</script>

<SectionBlock {...rest} data-slot="picture-section" aria-labelledby={headId} class={className}>
	{#snippet head()}<SectionHead id={headId} {title} {accent} {lede} aside={actions} />{/snippet}
	<PictureGrid {items} {href} {filter} />
	{@render children?.()}
</SectionBlock>
