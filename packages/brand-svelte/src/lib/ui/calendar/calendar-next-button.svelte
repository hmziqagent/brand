<script lang="ts">
	import { brandkit_kit_calendar_next_month } from "$paraglide/messages/brandkit_kit_calendar_next_month.js";
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { buttonVariants, type ButtonVariant } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		variant = "ghost",
		...restProps
	}: CalendarPrimitive.NextButtonProps & {
		variant?: ButtonVariant;
		labels?: Partial<{ nextMonth: string }>;
	} = $props();
</script>

<CalendarPrimitive.NextButton
	bind:ref
	class={cn(
		buttonVariants({ variant }),
		"size-(--cell-size) bg-transparent p-0 select-none disabled:opacity-50",
		className
	)}
	{...restProps}
>
	{#snippet child({ props })}
		<button {...props} aria-label={labels?.nextMonth ?? brandkit_kit_calendar_next_month()}>
			{#if children}
				{@render children?.()}
			{:else}
				<ChevronRightIcon class={cn("lucide cn-rtl-flip size-4", className)} />
			{/if}
		</button>
	{/snippet}
</CalendarPrimitive.NextButton>
