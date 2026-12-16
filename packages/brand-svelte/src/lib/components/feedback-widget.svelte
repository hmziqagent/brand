<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { FeedbackWidgetProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_feedback_label } from "$paraglide/messages/brandkit_kit_feedback_label.js";
	import { brandkit_kit_feedback_no } from "$paraglide/messages/brandkit_kit_feedback_no.js";
	import { brandkit_kit_feedback_question } from "$paraglide/messages/brandkit_kit_feedback_question.js";
	import { brandkit_kit_feedback_thanks } from "$paraglide/messages/brandkit_kit_feedback_thanks.js";
	import { brandkit_kit_feedback_yes } from "$paraglide/messages/brandkit_kit_feedback_yes.js";

	let {
		question: questionProp,
		options: optionsProp,
		thanks: thanksProp,
		path,
		value,
		labels,
		onfeedback,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & FeedbackWidgetProps & { class?: string } = $props();

	const label = $derived(labels?.label ?? brandkit_kit_feedback_label());
	const question = $derived(questionProp ?? labels?.question ?? brandkit_kit_feedback_question());
	const thanksText = $derived(thanksProp ?? labels?.thanks ?? brandkit_kit_feedback_thanks());
	const options = $derived(
		optionsProp ?? [
			{ value: "yes", label: labels?.yes ?? brandkit_kit_feedback_yes() },
			{ value: "no", label: labels?.no ?? brandkit_kit_feedback_no() },
		],
	);
	let picked = $state<string | undefined>(undefined);
	const votedValue = $derived(picked ?? (value !== undefined && options.some((o) => o.value === value) ? value : undefined));
	const voted = $derived(votedValue !== undefined);

	function vote(optionValue: string) {
		picked = optionValue;
		onfeedback?.({ value: optionValue, path: path ?? location.pathname });
	}
</script>

<div {...rest} data-slot="feedback-widget" data-path={path} class={cn("flex flex-col gap-3", className)}>
	<p class="text-sm font-medium text-foreground">{question}</p>
	<div role="radiogroup" aria-label={label} class="flex flex-wrap gap-2">
		{#each options as option (option.value)}
			<button
				type="button"
				role="radio"
				data-feedback-value={option.value}
				aria-checked={votedValue === option.value}
				disabled={voted}
				onclick={() => vote(option.value)}
				class="inline-flex h-9 items-center justify-center rounded-control px-3 text-sm font-medium ring-1 ring-foreground/15 transition-colors hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 aria-checked:bg-primary/10 aria-checked:text-brand-ink aria-checked:ring-primary/60 disabled:pointer-events-none disabled:opacity-60"
			>
				{option.label}
			</button>
		{/each}
	</div>
	<p data-feedback-thanks hidden={!voted} aria-live="polite" class="text-sm text-muted-foreground">{thanksText}</p>
</div>