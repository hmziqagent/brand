<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import type { BigNumbersProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		class: className,
		...rest
	}: BigNumbersProps & Omit<HTMLAttributes<HTMLUListElement>, keyof BigNumbersProps | "class"> & { class?: string } = $props();

	const columns: Record<number, string> = {
		1: "",
		2: "sm:grid-cols-2",
		3: "sm:grid-cols-3",
		4: "grid-cols-2 md:grid-cols-4",
		5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
		6: "grid-cols-2 md:grid-cols-3",
	};
	const cols = $derived(columns[items.length] ?? "grid-cols-2 md:grid-cols-4");
</script>

<ul data-slot="big-numbers" class={cn("grid gap-8", cols, className)} {...rest}>
	{#each items as [value, label], bi (bi)}
		<li class="flex flex-col gap-2 border-t border-foreground pt-4">
			<span class="text-figure font-medium">{value}</span>
			<span class="text-sm text-muted-foreground">{label}</span>
		</li>
	{/each}
</ul>
