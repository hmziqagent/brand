<script lang="ts">
	import { brandkit_app_sort_menu_sort } from "$paraglide/messages/brandkit_app_sort_menu_sort.js";
	import type { SortMenuProps } from "@hmziqrs/brand-core/props";
	import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
	import Check from "@lucide/svelte/icons/check";
	import * as DropdownMenu from "$brand/ui/dropdown-menu/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";

	let {
		labels,
		options,
		value,
		name = "sort",
		hrefFor,
		onSort,
		label,
		class: className,
		...rest
	}: SortMenuProps & {
		class?: string;
	} & Record<string, unknown> = $props();

	const current = $derived(options.find((option) => option.value === value));
	const text = $derived({
		sort: labels?.sort ?? brandkit_app_sort_menu_sort(),
	});

	const itemClass =
		"focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner px-2 py-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
</script>

{#snippet itemBody(option: { value: string; label: string })}
	<span class="truncate">{option.label}</span>
	{#if option.value === value}
		<Check class="lucide ms-auto" />
	{/if}
{/snippet}

<span data-slot="sort-menu" class={cn("inline-flex", className)} {...rest}>
	{#if value}
		<input type="hidden" {name} {value} />
	{/if}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" size="sm" class="max-w-44">
					<ArrowUpDown class="lucide" aria-hidden="true" />
					<span class="truncate">{current?.label ?? label ?? text.sort}</span>
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="w-48">
			{#each options as option (option.value)}
				<DropdownMenu.Item onSelect={onSort ? () => onSort(option.value) : undefined}>
					{#snippet child({ props })}
						{#if onSort}
							<button type="button" {...props} class={itemClass}>{@render itemBody(option)}</button>
						{:else}
							<a href={hrefFor?.(option.value)} {...props} class={itemClass}>{@render itemBody(option)}</a>
						{/if}
					{/snippet}
				</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</span>
