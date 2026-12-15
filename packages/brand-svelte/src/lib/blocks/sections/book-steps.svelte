<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from "@hmziqrs/brand-core/recipes";
	import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import Tag from "$brand/components/tag.svelte";
	import LineArt from "$brand/components/line-art.svelte";
	import CornerRings from "$brand/components/corner-rings.svelte";
	import Book from "$brand/components/book.svelte";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import type { BookStepsProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_book_steps_show_cover } from "$paraglide/messages/brandkit_kit_book_steps_show_cover.js";
	import { brandkit_kit_book_steps_turn } from "$paraglide/messages/brandkit_kit_book_steps_turn.js";

	let { data, labels, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class" | "title"> & BookStepsProps & { class?: string } = $props();

	const turnLabel = $derived(labels?.turn ?? brandkit_kit_book_steps_turn());
	const showCoverLabel = $derived(labels?.showCover ?? brandkit_kit_book_steps_show_cover());

	let at = $state(0);
	let turned = $state(false);

	const pick = (i: number) => {
		at = i;
		turned = false;
	};
</script>

<SectionBlock {...rest} data-slot="book-steps" pad="none" title={data.title} accent={data.accent} layout="stack" class={className}>
	<div class="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6">
		<div class="relative isolate flex min-h-[30rem] flex-col items-center justify-center overflow-hidden rounded-card px-6 pt-12 pb-6 ring-1 ring-foreground/10 sm:min-h-[36rem]">
			<CornerRings seed={data.seed} quiet class="-z-10 w-[55%] opacity-70" />
			<div class="my-auto w-[min(62%,17rem)]" data-line-art-host>
				{#each data.steps as s, i (i)}
					<div data-book-step={i} class={i !== at ? "hidden" : undefined}>
						<Book title={s.doc.title} note={s.meta.join(" · ")} tone={s.doc.tone} bind:turned label={turnLabel}>
							{#snippet art()}<span class="relative block aspect-[16/10]"><LineArt kind={s.doc.art} /></span>{/snippet}
							{#snippet back()}
								<span class="block text-[max(0.95rem,8cqw)] font-medium text-balance">{data.back.title}</span>
								<span class="mt-[8%] block text-[max(0.7rem,4.6cqw)] opacity-90">{data.back.body}</span>
							{/snippet}
						</Book>
					</div>
				{/each}
			</div>
			<div class="flex w-full flex-wrap items-center justify-between gap-3 pt-16">
				{#each data.steps as s, i (i)}
					<p data-book-line={i} class={cn(type.small, i !== at && "hidden")}>{s.n} / {s.label} · {s.doc.title}</p>
				{/each}
				<Button variant="outline" size="sm" aria-pressed={turned} onclick={() => (turned = !turned)}><RotateCcw class="lucide" data-icon="inline-start" />{turned ? showCoverLabel : turnLabel}</Button>
			</div>
		</div>
		<ol class="grid gap-4">
			{#each data.steps as s, i (i)}
				<li class="min-w-0">
					<button
						type="button"
						data-book-pick={i}
						aria-pressed={i === at}
						onclick={() => pick(i)}
						class="group/pick flex h-full w-full flex-col gap-3 rounded-card p-6 text-start ring-1 ring-foreground/10 transition-shadow outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/60 aria-pressed:ring-primary aria-pressed:hover:ring-primary motion-reduce:transition-none sm:p-8"
					>
						<span class="text-xl font-medium text-foreground">{s.title}</span>
						<span class="text-base text-foreground/85">{s.body}</span>
						<span class="mt-1 flex flex-wrap items-center gap-2">
							{#each s.meta as m, mi (mi)}
								<Tag class="group-aria-pressed/pick:hidden">{m}</Tag>
								<Tag tone="brand" class="hidden group-aria-pressed/pick:inline-flex">{m}</Tag>
							{/each}
							<span class="ms-auto text-sm text-muted-foreground">{s.doc.title}</span>
						</span>
					</button>
				</li>
			{/each}
		</ol>
	</div>
</SectionBlock>
