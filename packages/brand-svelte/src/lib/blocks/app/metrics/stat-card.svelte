<script lang="ts">
	import ErrorState from "$brand/blocks/app/states/error-state.svelte";
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { StatCardProps } from "@hmziqrs/brand-core/props";
	import MetricTrend from "./metric-trend.svelte";
	import type { MetricTrendProps } from "./types.js";

	let {
		label,
		value,
		trend,
		hint,
		href,
		chart,
		status = "success",
		onRetry,
		retryHref,
		class: className,
		...rest
	}: Omit<StatCardProps, "label" | "value" | "hint"> & {
		label: Snippet | string;
		value: Snippet | string;
		hint?: Snippet | string;
		trend?: MetricTrendProps;
		chart?: Snippet;
		onRetry?: () => void | Promise<void>;
		class?: string;
	} & Omit<HTMLAttributes<HTMLElement>, keyof StatCardProps> = $props();

	const root = $derived(
		cn(
			"flex min-w-0 flex-col gap-3 rounded-card border border-border px-4 py-4",
			href && "outline-none transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50",
			className,
		),
	);
</script>

{#snippet body()}
	<span class="truncate text-sm text-muted-foreground">
		{#if typeof label === "string"}{label}{:else}{@render label()}{/if}
	</span>
	{#if status === "pending"}
		<Skeleton class="h-8 w-20" />
		<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
			<Skeleton class="h-4 w-14" />
			<Skeleton class="h-4 w-20" />
		</div>
	{:else if status === "error"}
		<ErrorState size="compact" {onRetry} {retryHref} />
	{:else}
		<span class="min-w-0 text-xl font-medium [overflow-wrap:anywhere]">{#if typeof value === "string"}{value}{:else}{@render value()}{/if}</span>
		{#if trend}<MetricTrend {...trend} />{/if}
		{#if hint}
			<p class="text-sm text-muted-foreground">
				{#if typeof hint === "string"}{hint}{:else}{@render hint()}{/if}
			</p>
		{/if}
		{@render chart?.()}
	{/if}
{/snippet}

{#if href}
	<a {href} data-slot="stat-card" class={root} {...rest}>
		{@render body()}
	</a>
{:else}
	<div data-slot="stat-card" class={root} {...rest}>
		{@render body()}
	</div>
{/if}
