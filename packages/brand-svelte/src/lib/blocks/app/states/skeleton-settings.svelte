<script lang="ts">
	import { Skeleton } from "$brand/ui/skeleton/index.js";
	import SettingsFooter from "$brand/blocks/app/settings/settings-footer.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { SkeletonSettingsProps } from "@hmziqrs/brand-core/props";

	let {
		rows = 3,
		description = [2, 2],
		orientation = "vertical",
		control,
		footer = false,
		class: className,
		...rest
	}: SkeletonSettingsProps & { class?: string } = $props();

	const rowList = $derived(
		(typeof rows === "number"
			? Array.from({ length: rows }, () => ({ description: undefined as [number, number] | undefined }))
			: rows
		).map((row) => ({
			description: row.description ?? ([1, 1] as [number, number]),
		})),
	);

	const controlShape = $derived(control ?? (orientation === "vertical" ? "field" : "switch"));

	const sectionDescription = {
		"1,1": "h-5",
		"2,1": "h-10 sm:h-5",
		"1,2": "h-5 lg:h-10",
		"2,2": "h-10 sm:h-5 lg:h-10",
	} as const;
	const rowDescription = {
		"1,1": "h-5",
		"2,1": "h-10 sm:h-5",
		"1,2": "h-5 sm:h-10",
		"2,2": "h-10",
	} as const;
	const shapeOf = (map: Record<string, string>, pair: [number, number]): string =>
		map[`${pair[0]},${pair[1]}`] ?? map["1,1"];
</script>

<div
	data-slot="skeleton-settings"
	class={cn("flex flex-col gap-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-12", className)}
	aria-hidden="true" {...rest}>
	<div class="flex flex-col gap-2 lg:pt-6">
		<Skeleton class="h-6 w-32" />
		<Skeleton class={cn("w-full max-w-72", shapeOf(sectionDescription, description))} />
	</div>
	<div class="rounded-card border border-border">
		<div class="divide-y divide-border">
			{#each rowList as row, i (`${row.description.join()}-${i}`)}
				{#if orientation === "vertical"}
					<div class="px-4 py-4 sm:px-6">
						<div class="flex flex-col gap-2">
							<Skeleton class="h-5 w-24" />
							<Skeleton class="h-9 w-full max-w-72" />
							<Skeleton class={cn("w-64", shapeOf(rowDescription, row.description))} />
						</div>
					</div>
				{:else}
					<div class="px-4 py-4 sm:px-6">
						<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
							<div class="flex min-w-0 flex-col gap-1">
								<Skeleton class="h-5 w-44" />
								<Skeleton class={cn("w-64", shapeOf(rowDescription, row.description))} />
							</div>
							<div class="flex min-w-0 flex-col items-start gap-2 sm:items-end">
								{#if controlShape === "button"}
									<Skeleton class="h-9 w-36 shrink-0" />
								{:else if controlShape === "switch"}
									<Skeleton class="h-[18.4px] w-8 shrink-0 rounded-full" />
								{:else}
									<Skeleton class="h-9 w-full max-w-72" />
								{/if}
							</div>
						</div>
					</div>
				{/if}
			{/each}
		</div>
		{#if footer}
			<SettingsFooter>
				{#snippet actions()}
					<Skeleton class="h-9 w-28" />
				{/snippet}
			</SettingsFooter>
		{/if}
	</div>
</div>
