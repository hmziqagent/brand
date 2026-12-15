<script lang="ts">
	import { brandkit_questionnaire_progress } from "$paraglide/messages/brandkit_questionnaire_progress.js";
	import { brandkit_questionnaire_progress_label } from "$paraglide/messages/brandkit_questionnaire_progress_label.js";
	import { type Snippet } from "svelte";
	import { cn, type WithElementRef } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import { useQuestionnaireController } from "./context.svelte.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		children?: Snippet;
		labels?: Partial<{ label: string; text: (current: number, total: number) => string }>;
	} = $props();

	const root = useQuestionnaireController("Questionnaire.Progress");

	function progressText(current: number, total: number) {
		return labels?.text?.(current, total) ?? brandkit_questionnaire_progress({ current, total });
	}

	const text = $derived(root.total ? progressText(root.currentNumber, root.total) : undefined);
</script>

<div
	bind:this={ref}
	data-slot="questionnaire-progress"
	data-current={root.currentNumber}
	data-first={root.first ? "" : undefined}
	data-last={root.last ? "" : undefined}
	data-total={root.total}
	role="progressbar"
	aria-label={labels?.label ?? brandkit_questionnaire_progress_label()}
	aria-live="polite"
	aria-valuemax={root.total || undefined}
	aria-valuemin={root.total ? 1 : undefined}
	aria-valuenow={root.total ? root.currentNumber : undefined}
	aria-valuetext={text}
	class={cn("min-h-[1lh] w-fit min-w-[14ch] text-xs font-medium text-muted-foreground tabular-nums", className)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		{text}
	{/if}
</div>
