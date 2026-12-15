<script lang="ts">
	import ArrowDownRight from "@lucide/svelte/icons/arrow-down-right";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import Minus from "@lucide/svelte/icons/minus";
	import { brandkit_app_metric_trend_no_change } from "$paraglide/messages/brandkit_app_metric_trend_no_change.js";
	import { brandkit_app_metric_trend_up } from "$paraglide/messages/brandkit_app_metric_trend_up.js";
	import { brandkit_app_metric_trend_down } from "$paraglide/messages/brandkit_app_metric_trend_down.js";
	import { brandkit_app_metric_trend_points } from "$paraglide/messages/brandkit_app_metric_trend_points.js";
	import { cn } from "$brand/brand-utils.js";
	import { brandLocale } from "$brand/i18n.js";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import type { MetricTrendProps } from "@hmziqrs/brand-core/props";

	let {
		change,
		good = "up",
		format = "percent",
		comparison,
		labels,
		class: className,
		...rest
	}: MetricTrendProps & { class?: string } & Record<string, unknown> = $props();

	const locale = brandLocale();
	const direction = $derived(change > 0 ? "up" : change < 0 ? "down" : "flat");
	const Icon = $derived(direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus);

	const tone = $derived(
		direction === "flat" || good === "neither"
			? "text-muted-foreground"
			: direction === good
				? "text-success"
				: "text-destructive",
	);

	const messages = $derived({
		noChange: labels?.noChange ?? brandkit_app_metric_trend_no_change(),
		up: labels?.up ?? brandkit_app_metric_trend_up(),
		down: labels?.down ?? brandkit_app_metric_trend_down(),
		points: labels?.points ?? ((amount: string, count: number) => brandkit_app_metric_trend_points({ amount, count })),
	});

	const magnitudeValue = $derived(format === "percent" ? Math.abs(change) * 100 : Math.abs(change));
	const magnitude = $derived(formatNumber(magnitudeValue, locale, { maximumFractionDigits: 1 }));
	const amount = $derived(
		format === "percent" ? `${magnitude}%` : format === "points" ? messages.points(magnitude, magnitudeValue) : magnitude,
	);

	const text = $derived(direction === "flat" ? messages.noChange : `${change > 0 ? "+" : "−"}${amount}`);

	const spoken = $derived(
		direction === "flat"
			? `${messages.noChange}${comparison ? ` ${comparison}` : ""}`
			: `${direction === "up" ? messages.up : messages.down} ${amount}${comparison ? ` ${comparison}` : ""}`,
	);
</script>

<span data-slot="metric-trend" class={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1", className)} {...rest}>
	<span class={cn("inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap", tone)} aria-hidden="true">
		<Icon class="lucide size-4 shrink-0" />
		{text}
	</span>
	{#if comparison}
		<span class="text-xs whitespace-nowrap text-muted-foreground" aria-hidden="true">{comparison}</span>
	{/if}
	<span class="sr-only">{spoken}</span>
</span>
