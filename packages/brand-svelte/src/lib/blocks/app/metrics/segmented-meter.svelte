<script lang="ts">
	import { brandkit_app_usage_meter_of } from "$paraglide/messages/brandkit_app_usage_meter_of.js";
	import { brandkit_app_usage_meter_no_limit } from "$paraglide/messages/brandkit_app_usage_meter_no_limit.js";
	import { brandkit_app_usage_meter_limit_reached } from "$paraglide/messages/brandkit_app_usage_meter_limit_reached.js";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import CircleAlert from "@lucide/svelte/icons/circle-alert";
	import RingGauge from "$brand/components/ring-gauge.svelte";
	import { cn, styleText } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { MeterSegment, SegmentedMeterProps } from "@hmziqrs/brand-core/props";

	let {
		label,
		used,
		limit,
		unit,
		locale,
		labels,
		resetsOn,
		variant = "bar",
		warnAt = 0.8,
		limitMessage,
		action,
		segments,
		legend,
		class: className,
		...rest
	}: Omit<SegmentedMeterProps, "label" | "resetsOn" | "limitMessage" | "segments"> & {
		label: Snippet | string;
		resetsOn?: Snippet | string;
		limitMessage?: Snippet | string;
		action?: Snippet;
		segments?: MeterSegment[];
		legend?: Snippet;
		class?: string;
	} & Record<string, unknown> = $props();

	const labelId = $props.id();

	const current = brandLocale();
	const formatCount = (value: number) => formatNumber(value, locale ?? current);
	const ratio = $derived(limit === null || limit <= 0 ? 0 : used / limit);
	const tone = $derived(ratio >= 1 ? "destructive" : ratio >= warnAt ? "warning" : "primary");
	const fill = $derived(
		tone === "destructive" ? "bg-destructive" : tone === "warning" ? "bg-warning" : "bg-primary",
	);
	const share = $derived(`${Math.round(Math.min(ratio, 1) * 100)}%`);
	const segmentFill = {
		primary: "bg-primary",
		warning: "bg-warning",
		destructive: "bg-destructive",
		muted: "bg-muted-foreground/40",
	} as const;
	const text = $derived({
		limitReached: labels?.limitReached ?? brandkit_app_usage_meter_limit_reached(),
		noLimit: labels?.noLimit ?? brandkit_app_usage_meter_no_limit(),
		usage: (usedText: string, limitText: string, unitText: string, count: number) => labels?.usage?.(usedText, limitText, unitText, count) ?? brandkit_app_usage_meter_of({ count, used: usedText, limit: limitText, unit: unitText }),
	});
	const words = $derived(
		limit === null ? `${formatCount(used)} ${unit}` : text.usage(formatCount(used), formatCount(limit), unit, used),
	);
	const segmentShare = (value: number) =>
		`${limit ? Math.min((value / limit) * 100, 100) : 0}%`;
</script>

{#snippet labelSpan(extraClass: string | undefined)}
	<span id={labelId} class={cn("text-sm text-muted-foreground", extraClass)}>
		{#if typeof label === "string"}{label}{:else}{@render label()}{/if}
	</span>
{/snippet}

{#snippet wordLine(extraClass: string | undefined)}
	<span class={cn("text-sm", extraClass)}>
		<span class="font-medium">{words}</span>
		{#if limit === null}
			<span class="text-muted-foreground"> · {text.noLimit}</span>
		{/if}
		{#if resetsOn}
			<span class="text-muted-foreground">
				{#if typeof resetsOn === "string"} · {resetsOn}{:else} · {@render resetsOn()}{/if}
			</span>
		{/if}
	</span>
{/snippet}

{#snippet bar()}
	<div class="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
		{#if segments?.length}
			<div class="flex h-full">
				{#each segments as segment, i (i)}
					<div class={cn("h-full", segmentFill[segment.tone ?? "primary"])} style={styleText({ width: segmentShare(segment.value) })}></div>
				{/each}
			</div>
		{:else}
			<div class={cn("h-full rounded-full", fill)} style={styleText({ width: share })}></div>
		{/if}
	</div>
{/snippet}

<div data-slot="segmented-meter" class={cn("flex min-w-0 flex-col gap-2", className)} {...rest}>
	{#if limit === null}
		{@render labelSpan(undefined)}
		{@render wordLine(undefined)}
	{:else if variant === "ring"}
		<div
			class="flex items-center gap-4"
			role="meter"
			aria-labelledby={labelId}
			aria-valuemin={0}
			aria-valuemax={limit}
			aria-valuenow={Math.min(used, limit)}
			aria-valuetext={words}
		>
			<RingGauge value={Math.min(ratio, 1)} {tone} />
			<div class="flex min-w-0 flex-col gap-2">
				{@render labelSpan(undefined)}
				{@render wordLine(undefined)}
			</div>
		</div>
	{:else}
		<div
			class="flex w-full flex-col gap-2"
			role="meter"
			aria-labelledby={labelId}
			aria-valuemin={0}
			aria-valuemax={limit}
			aria-valuenow={Math.min(used, limit)}
			aria-valuetext={words}
		>
			{@render labelSpan(undefined)}
			{@render bar()}
			{@render wordLine(undefined)}
		</div>
	{/if}

	{#if legend}
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
			{@render legend()}
		</div>
	{/if}

	{#if limit !== null && ratio >= 1}
		<div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
			<span class="inline-flex items-center gap-2 text-sm text-destructive">
				<CircleAlert class="lucide size-4 shrink-0" aria-hidden="true" />
				{#if typeof limitMessage === "string"}{limitMessage}{:else if limitMessage}{@render limitMessage()}{:else}{text.limitReached}{/if}
			</span>
			{@render action?.()}
		</div>
	{/if}
</div>
