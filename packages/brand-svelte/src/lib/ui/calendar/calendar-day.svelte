<script lang="ts">
	import { brandkit_kit_calendar_today_day } from "$paraglide/messages/brandkit_kit_calendar_today_day.js";
	import { brandkit_kit_calendar_selected_day } from "$paraglide/messages/brandkit_kit_calendar_selected_day.js";
	import { brandkit_kit_calendar_today_selected_day } from "$paraglide/messages/brandkit_kit_calendar_today_selected_day.js";
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import { cn } from "$brand/brand-utils.js";

	function dayLabel(date: string, today: boolean, selected: boolean) {
		if (today && selected) return labels?.todaySelected?.(date) ?? brandkit_kit_calendar_today_selected_day({ date });
		if (today) return labels?.today?.(date) ?? brandkit_kit_calendar_today_day({ date });
		if (selected) return labels?.selected?.(date) ?? brandkit_kit_calendar_selected_day({ date });
		return date;
	}

	let {
		ref = $bindable(null),
		class: className,
		labels,
		...restProps
	}: CalendarPrimitive.DayProps & {
		labels?: Partial<{ today: (date: string) => string; selected: (date: string) => string; todaySelected: (date: string) => string }>;
	} = $props();
</script>

<CalendarPrimitive.Day
	bind:ref
	class={cn(
		"flex size-(--cell-size) flex-col items-center justify-center gap-1 rounded-(--cell-radius) p-0 leading-none font-normal whitespace-nowrap select-none",
		"[&:last-child[data-selected=true]_button]:rounded-e-(--cell-radius)",
		"not-data-selected:hover:bg-accent/50 not-data-selected:hover:text-accent-foreground",
		"[&[data-today]:not([data-selected])]:bg-accent [&[data-today]:not([data-selected])]:text-accent-foreground [&[data-today][data-disabled]]:text-muted-foreground",
		"data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:text-foreground",
		"[&[data-outside-month]:not([data-selected])]:text-muted-foreground [&[data-outside-month]:not([data-selected])]:hover:text-accent-foreground",
		"data-[disabled]:pointer-events-none data-[disabled]:text-muted-foreground data-[disabled]:opacity-50",
		"data-[unavailable]:text-muted-foreground data-[unavailable]:line-through",
		"focus:relative focus:border-ring focus:ring-ring/50",
		"[&>span]:text-xs [&>span]:opacity-70",
		className
	)}
	{...restProps}
>
{#snippet child({ props, day })}
	{@const named = dayLabel(String(props["aria-label"] ?? ""), props["data-today"] !== undefined, props["data-selected"] !== undefined)}
	<div {...props} aria-label={named}>{day}</div>
{/snippet}
</CalendarPrimitive.Day>
