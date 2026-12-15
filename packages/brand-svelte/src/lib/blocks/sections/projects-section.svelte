<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ProjectsSectionProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import ProjectRows from "$brand/components/project-rows.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import SectionHead from "./section-head.svelte";

	let {
		title,
		accent,
		lede,
		actions,
		projects,
		href = "#",
		children,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProjectsSectionProps & {
		actions?: Snippet;
		children?: Snippet;
		class?: string;
	} = $props();
</script>

<SectionBlock {...rest} data-slot="projects-section" class={className}>
	{#snippet head()}<SectionHead {title} {accent} {lede} aside={actions} />{/snippet}
	<ProjectRows {projects} {href} />
	{@render children?.()}
</SectionBlock>
