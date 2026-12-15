<script lang="ts">
	import { brandkit_app_table_pagination_range } from "$paraglide/messages/brandkit_app_table_pagination_range.js";
	import { brandkit_app_table_pagination_empty } from "$paraglide/messages/brandkit_app_table_pagination_empty.js";
	import { brandkit_app_table_rows_per_page } from "$paraglide/messages/brandkit_app_table_rows_per_page.js";
	import { brandkit_app_table_per_page } from "$paraglide/messages/brandkit_app_table_per_page.js";
	import { brandkit_app_table_previous_page } from "$paraglide/messages/brandkit_app_table_previous_page.js";
	import { brandkit_app_table_next_page } from "$paraglide/messages/brandkit_app_table_next_page.js";
	import { brandkit_app_table_pages } from "$paraglide/messages/brandkit_app_table_pages.js";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import ChevronDown from "@lucide/svelte/icons/chevron-down";
	import ChevronLeft from "@lucide/svelte/icons/chevron-left";
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import type { HTMLAttributes } from "svelte/elements";
	import type { TablePaginationProps } from "@hmziqrs/brand-core/props";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		page,
		pageSize,
		total,
		pageHref,
		onPage,
		onPageSize,
		pageSizes,
		navLabel,
		labels,
		class: className,
		...rest
	}: TablePaginationProps & { class?: string } & Omit<HTMLAttributes<HTMLDivElement>, keyof TablePaginationProps> = $props();

	const lastPage = $derived(Math.max(1, Math.ceil(total / pageSize)));
	const shown = $derived(Math.min(page * pageSize, total));
	const locale = brandLocale();
	const text = $derived({
		pages: labels?.pages ?? brandkit_app_table_pages(),
		rowsPerPage: labels?.rowsPerPage ?? brandkit_app_table_rows_per_page(),
		previousPage: labels?.previousPage ?? brandkit_app_table_previous_page(),
		nextPage: labels?.nextPage ?? brandkit_app_table_next_page(),
		empty: labels?.empty ?? brandkit_app_table_pagination_empty(),
		range: (from: string, to: string, totalText: string, count: number) => labels?.range?.(from, to, totalText, count) ?? brandkit_app_table_pagination_range({ count, from, to, total: totalText }),
		perPage: (size: string, count: number) => labels?.perPage?.(size, count) ?? brandkit_app_table_per_page({ count, size }),
	});
	const range = $derived(total === 0 ? text.empty : text.range(formatNumber((page - 1) * pageSize + 1, locale), formatNumber(shown, locale), formatNumber(total, locale), total));
</script>

<div
	data-slot="table-pagination"
	class={cn("flex flex-wrap items-center justify-between gap-3 px-4 py-3", className)}
	{...rest}
>
	<p class="text-sm text-muted-foreground tabular-nums">{range}</p>
	<div class="flex items-center gap-3">
		{#if pageSizes}
			<div class="relative">
				<select
					name="per_page"
					aria-label={text.rowsPerPage}
					value={String(pageSize)}
					onchange={(event) => {
						if (onPageSize) onPageSize(Number(event.currentTarget.value));
						else event.currentTarget.form?.requestSubmit();
					}}
					class="h-8 appearance-none rounded-control border border-border bg-background pe-8 ps-3 text-sm shadow-raised outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3"
				>
					{#each pageSizes as size (size)}
						<option value={size}>{text.perPage(formatNumber(size, locale), size)}</option>
					{/each}
				</select>
				<ChevronDown
					class="lucide pointer-events-none absolute top-1/2 end-2 size-4 -translate-y-1/2 text-muted-foreground"
					aria-hidden="true"
				/>
			</div>
		{/if}
		<nav aria-label={navLabel ?? text.pages} class="flex items-center gap-2">
			{#if page > 1}
				<Button
					variant="outline"
					size="sm"
					href={onPage ? undefined : pageHref?.(page - 1)}
					onclick={onPage ? () => onPage(page - 1) : undefined}
					aria-label={text.previousPage}
				>
					<ChevronLeft class="lucide" aria-hidden="true" />
				</Button>
			{:else}
				<Button variant="outline" size="sm" disabled aria-label={text.previousPage}>
					<ChevronLeft class="lucide" aria-hidden="true" />
				</Button>
			{/if}
			{#if page < lastPage}
				<Button
					variant="outline"
					size="sm"
					href={onPage ? undefined : pageHref?.(page + 1)}
					onclick={onPage ? () => onPage(page + 1) : undefined}
					aria-label={text.nextPage}
				>
					<ChevronRight class="lucide" aria-hidden="true" />
				</Button>
			{:else}
				<Button variant="outline" size="sm" disabled aria-label={text.nextPage}>
					<ChevronRight class="lucide" aria-hidden="true" />
				</Button>
			{/if}
		</nav>
	</div>
</div>
