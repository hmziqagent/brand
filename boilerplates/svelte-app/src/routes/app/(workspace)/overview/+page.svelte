<script lang="ts">
	import { brandLocale } from '$brand/i18n.js';
	const locale = brandLocale();
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import AppPage from '$brand/blocks/app/shell/app-page.svelte';
	import AppPageHeader from '$brand/blocks/app/shell/app-page-header.svelte';
	import DataState from '$brand/blocks/app/states/data-state.svelte';
	import ErrorState from '$brand/blocks/app/states/error-state.svelte';
	import SkeletonStats from '$brand/blocks/app/states/skeleton-stats.svelte';
	import StatCard from '$brand/blocks/app/metrics/stat-card.svelte';
	import StatGrid from '$brand/blocks/app/metrics/stat-grid.svelte';
	import UsageMeter from '$brand/blocks/app/metrics/usage-meter.svelte';
	import { Button } from '$brand/ui/button/index.js';
	import { Skeleton } from '$brand/ui/skeleton/index.js';
	import { Segmented } from '$brand/index.js';
	import { overview, usage, type Range } from '@hmziqrs/brand-core/app/demo-data';
	import { DemoLoad } from '#lib/demo-load.svelte.js';

	const load = new DemoLoad(page.url.searchParams.get('state'));

	const ranges: Range[] = ['7', '30', '90'];
	const range = $derived(
		ranges.find((value) => value === page.url.searchParams.get('range')) ?? '30',
	);
	const stats = $derived(overview[range]);

	function setRange(next: string) {
		const url = new URL(page.url.href);
		if (next === '30') url.searchParams.delete('range');
		else url.searchParams.set('range', next);
		void goto(url.pathname + url.search + url.hash, { reset: false });
	}

	const events = $derived(
		load.state === 'limit' ? usage.events.limit : usage.events.used,
	);

	const numbers = new Intl.NumberFormat(locale);
	const eventsWords = `${numbers.format(usage.events.used)} of ${numbers.format(usage.events.limit)} ${usage.events.unit}`;
</script>

<svelte:head>
	<title>Overview — svelte-app</title>
</svelte:head>

{#snippet rangePicker()}
	<Segmented
		label="Date range"
		value={range}
		onvaluechange={setRange}
		options={ranges.map((value) => ({ value, label: `${value} days` }))}
	/>
{/snippet}

{#snippet loadingGrid()}
	<div class="flex flex-col gap-6">
		<SkeletonStats count={4} />
		<div class="grid gap-3 sm:grid-cols-3">
			<div class="flex flex-col gap-2 rounded-card border border-border px-4 py-4">
				<div class="relative text-sm">
					<span class="invisible text-muted-foreground">Events this month</span>
					<Skeleton class="absolute inset-0" />
				</div>
				<Skeleton class="h-2 w-full" />
				<div class="relative text-sm">
					<span class="invisible">
						<span class="font-medium">{eventsWords}</span>
						<span class="text-muted-foreground"> · Resets on {usage.events.resetsOn}</span>
					</span>
					<Skeleton class="absolute inset-0" />
				</div>
			</div>
			<div class="flex items-center gap-4 rounded-card border border-border px-4 py-4">
				<Skeleton class="size-18 rounded-full" />
				<div class="flex flex-col gap-2">
					<Skeleton class="h-5 w-24" />
					<Skeleton class="h-5 w-32" />
				</div>
			</div>
			<div class="flex flex-col gap-2 rounded-card border border-border px-4 py-4">
				<Skeleton class="h-5 w-24" />
				<Skeleton class="h-2 w-full" />
				<Skeleton class="h-5 w-32" />
			</div>
		</div>
	</div>
{/snippet}

{#snippet errorBlock()}
	<ErrorState kind={load.kind} onRetry={load.load} />
{/snippet}

<AppPage>
	<AppPageHeader title="Overview" actions={rangePicker} />

	<DataState status={load.status} loadingLabel="Loading the overview" class="mt-8">
		{#snippet loading()}
			{@render loadingGrid()}
		{/snippet}
		{#snippet error()}
			{@render errorBlock()}
		{/snippet}
		<div class="flex flex-col gap-6">
			<StatGrid>
				{#each stats as stat (stat.label)}
					<StatCard
						label={stat.label}
						value={stat.value}
						trend={{ change: stat.change, good: stat.good, format: stat.format, comparison: stat.comparison }}
					/>
				{/each}
			</StatGrid>

			<div class="grid gap-3 sm:grid-cols-3">
				<div class="rounded-card border border-border px-4 py-4">
					<UsageMeter
						label="Events this month"
						used={events}
						limit={usage.events.limit}
						unit={usage.events.unit}
						resetsOn={`Resets on ${usage.events.resetsOn}`}
						limitMessage="You've used every event this month. New events are dropped until it resets."
					>
						{#snippet action()}
							<Button variant="link" size="sm" class="h-auto p-0" href="/app/settings/billing">Upgrade</Button>
						{/snippet}
					</UsageMeter>
				</div>
				<div class="rounded-card border border-border px-4 py-4">
					<UsageMeter variant="ring" label="Seats" used={usage.seats.used} limit={usage.seats.limit} unit={usage.seats.unit} />
				</div>
				<div class="rounded-card border border-border px-4 py-4">
					<UsageMeter label="Data kept" used={usage.retention.used} limit={usage.retention.limit} unit={usage.retention.unit} />
				</div>
			</div>
		</div>
	</DataState>
</AppPage>
