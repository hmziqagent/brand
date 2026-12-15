<script lang="ts">
	import { brandkit_kit_calendar_previous_month } from "$paraglide/messages/brandkit_kit_calendar_previous_month.js";
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import { buttonVariants, type ButtonVariant } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		labels,
		variant = "ghost",
		...restProps
	}: CalendarPrimitive.PrevButtonProps & {
		variant?: ButtonVariant;
		labels?: Partial<{ previousMonth: string }>;
	} = $props();
</script>

<CalendarPrimitive.PrevButton
	bind:ref
	class={cn(
		buttonVariants({ variant }),
		"size-(--cell-size) bg-transparent p-0 select-none disabled:opacity-50",
		className
	)}
	{...restProps}
>
	{#snippet child({ props })}
		<button {...props} aria-label={labels?.previousMonth ?? brandkit_kit_calendar_previous_month()}>
			{#if children}
				{@render children?.()}
			{:else}
				<ChevronLeftIcon class={cn("lucide cn-rtl-flip size-4", className)} />
			{/if}
		</button>
	{/snippet}
</CalendarPrimitive.PrevButton>
