<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { faqDocumentClasses } from "@hmziqrs/brand-core/faq-document";
	import type { FaqDocumentProps } from "@hmziqrs/brand-core/props";
	import SitePage from "$brand/blocks/site/site-page.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import Questions from "$brand/components/questions.svelte";
	import Question from "$brand/components/question.svelte";
	import RichBlocks from "./rich-blocks.svelte";

	let {
		data,
		open = false,
		after,
		class: className,
		...rest
	}: FaqDocumentProps &
		Omit<HTMLAttributes<HTMLElement>, keyof FaqDocumentProps | "class" | "title"> & {
			class?: string;
			after?: Snippet;
		} = $props();

	const c = faqDocumentClasses;
	const isOpen = (id: string) => (typeof open === 'boolean' ? open : open.includes(id));
</script>

<SitePage title={data.title} accent={data.accent} class={className} {after} {...rest}>
	<div data-slot="faq-document" class={c.stack}>
		<Questions>
			{#each data.entries as entry, i (entry.id)}
				<Question id={entry.id} number={i + 1} question={entry.q} open={isOpen(entry.id)}>
					<RichBlocks blocks={entry.blocks ?? [['p', entry.a ?? ''] as const]} class={c.answer} />
				</Question>
			{/each}
		</Questions>

		{#if data.closing && data.closing.length > 0}
			<Prose size="page">
				<RichBlocks blocks={data.closing} />
			</Prose>
		{/if}
	</div>
</SitePage>
