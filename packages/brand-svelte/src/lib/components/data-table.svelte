<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import * as Table from "$brand/ui/table/index.js";
	import type { DataTableProps } from "@hmziqrs/brand-core/props";

	let {
		columns,
		rows,
		variant = "accent",
		names = 1,
		accent: accentColumn,
		class: className,
		...rest
	}: Omit<DataTableProps, "columns" | "rows"> & {
		columns: (Snippet | string)[];
		rows: (Snippet | string)[][];
		class?: string;
	} = $props();

	const accent = $derived(variant === "accent");
	const washed = $derived(accentColumn ?? columns.length - 1);
</script>

<div data-slot="data-table" class={cn(accent && "overflow-hidden rounded-card border", className)} {...rest}>
	<Table.Root class="text-sm">
		<Table.Header class={cn(!accent && "[&_tr]:border-foreground")}>
			<Table.Row class="hover:bg-transparent">
				{#each columns as c, i (i)}
					<Table.Head class={cn("h-auto py-3 font-medium text-foreground", accent ? "px-4" : "px-3", accent && i === washed && "bg-primary/7 text-brand-ink")}>
						{#if typeof c === "string"}{c}{:else}{@render c()}{/if}
					</Table.Head>
				{/each}
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each rows as row, r (r)}
				<Table.Row class="hover:bg-transparent">
					{#each row as cell, i (i)}
						<Table.Cell
							class={cn(
								"py-3 align-top",
								accent ? "px-4" : "px-3",
								accent && i === washed && "bg-primary/7",
								i < names ? "whitespace-nowrap text-foreground" : "min-w-36 whitespace-normal text-muted-foreground",
							)}
						>
							{#if typeof cell === "string"}{cell}{:else}{@render cell()}{/if}
						</Table.Cell>
					{/each}
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
