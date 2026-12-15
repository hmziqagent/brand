<script lang="ts" module>
	export type { StepCard } from "@hmziqrs/brand-core/data";
</script>

<script lang="ts">
	import type { Snippet } from "svelte";
	import type { StepCardsProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";

	let {
		steps,
		demo,
		class: className,
		...rest
	}: StepCardsProps & { demo?: Snippet<[number]>; class?: string } = $props();
</script>

<div data-slot="step-cards" class={cn("grid gap-3 md:grid-cols-3", className)} {...rest}>
	{#each steps as s, i (i)}
		<article class="flex min-h-[26rem] min-w-0 flex-col overflow-hidden rounded-card ring-1 ring-foreground/10 md:min-h-[32rem]">
			<h3 class="px-6 pt-6 text-section font-medium">
				<span class="text-muted-foreground">{s.n ?? String(i + 1).padStart(2, "0")}</span> <span class="text-foreground">{s.word}</span>
			</h3>
			<div class="relative flex flex-1 items-center justify-center px-6 py-8">{@render demo?.(i)}</div>
			<div class="px-6 pb-6">
				<p class="text-xl font-medium text-foreground">{s.title}</p>
				<p class="mt-2 text-sm text-foreground/80">{s.body}</p>
			</div>
		</article>
	{/each}
</div>
