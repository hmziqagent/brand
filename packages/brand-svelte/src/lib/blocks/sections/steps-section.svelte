<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { StepsSectionProps } from "@hmziqrs/brand-core/props";
	import StepCards from "$brand/components/step-cards.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import SectionHead from "./section-head.svelte";

	let {
		title,
		accent,
		lede,
		actions,
		steps,
		demo,
		children,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & StepsSectionProps & {
		actions?: Snippet;
		demo?: Snippet<[number]>;
		children?: Snippet;
		class?: string;
	} = $props();
	const uid = $props.id();
const headId = `${uid}-title`;
</script>

<SectionBlock {...rest} data-slot="steps-section" aria-labelledby={headId} class={className}>
	{#snippet head()}<SectionHead id={headId} {title} {accent} {lede} aside={actions} />{/snippet}
	<StepCards {steps} {demo} />
	{@render children?.()}
</SectionBlock>
