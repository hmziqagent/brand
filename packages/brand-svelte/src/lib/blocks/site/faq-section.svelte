<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { FaqSectionProps } from "@hmziqrs/brand-core/props";
	import type { PricingFaqData } from "@hmziqrs/brand-core/data";
	type PricingFaqItem = PricingFaqData["items"][number];
	import SectionBlock from "./section-block.svelte";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import Questions from "$brand/components/questions.svelte";
	import Question from "$brand/components/question.svelte";

	let { faq, answer, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class" | "title"> & FaqSectionProps & { answer?: Snippet<[PricingFaqItem]>; class?: string } = $props();
</script>

<SectionBlock {...rest} data-slot="faq-section" pad="none" class={className}>
	<div class="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
		<SectionHead title={faq.title} lede={faq.lede} layout="stack" titleClass="max-w-[12ch]" class="lg:sticky lg:top-[calc(var(--pricing-top,0px)+2rem)] lg:self-start" />
		<Questions class="max-w-none">
			{#each faq.items as item, i (i)}
				<Question number={i + 1} open={i === 0}>
					{#snippet question()}{item.q}{/snippet}
					{#if answer}{@render answer(item)}{:else}<p class="text-sm text-foreground/85">{item.a}</p>{/if}
				</Question>
			{/each}
		</Questions>
	</div>
</SectionBlock>
