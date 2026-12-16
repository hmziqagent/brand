<script lang="ts">
	import Ellipsis from "@lucide/svelte/icons/ellipsis";
	import * as DropdownMenu from "$brand/ui/dropdown-menu/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { Icon } from "$brand/blocks/app/shell/types.js";
	import type { RowActionItem } from "@hmziqrs/brand-core/data";
	import type { RowActionsProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	type Item = RowActionItem & {
		icon?: Icon;
		onSelect?: () => void;
	};

	let {
		label,
		items,
		class: className,
		...rest
	}: Omit<RowActionsProps, "items"> & {
		items: Item[];
		class?: string;
	} & Omit<HTMLAttributes<HTMLDivElement>, keyof RowActionsProps | "class"> = $props();

	let root: HTMLDivElement | undefined = $state();

	const plain = $derived(items.filter((item) => item.tone !== "destructive"));
	const destructive = $derived(items.filter((item) => item.tone === "destructive"));

	const select = (item: Item) => {
		item.onSelect?.();
		if (item.action) root?.dispatchEvent(new CustomEvent("row-action", { detail: { action: item.action }, bubbles: true }));
	};

	const itemClass =
		"focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner px-2 py-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
</script>

<div bind:this={root} data-slot="row-actions" class={cn("flex justify-end", className)} {...rest}>
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="ghost" size="icon-sm" aria-label={label}>
					<Ellipsis class="lucide" aria-hidden="true" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="w-44">
			{#each plain as item, i (i)}
				{#if item.href}
					<DropdownMenu.Item disabled={item.disabled}>
						{#snippet child({ props })}
							<a href={item.href} {...props} class={itemClass}>
								{#if item.icon}
									<item.icon class="lucide" />
								{/if}
								<span class="truncate">{item.label}</span>
							</a>
						{/snippet}
					</DropdownMenu.Item>
				{:else}
					<DropdownMenu.Item disabled={item.disabled} onclick={() => select(item)}>
						{#if item.icon}
							<item.icon class="lucide" />
						{/if}
						<span class="truncate">{item.label}</span>
					</DropdownMenu.Item>
				{/if}
			{/each}
			{#if destructive.length}
				<DropdownMenu.Separator />
				{#each destructive as item, i (i)}
					{#if item.href}
						<DropdownMenu.Item variant="destructive" disabled={item.disabled}>
							{#snippet child({ props })}
								<a href={item.href} {...props} class={itemClass}>
									{#if item.icon}
										<item.icon class="lucide" />
									{/if}
									<span class="truncate">{item.label}</span>
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{:else}
						<DropdownMenu.Item variant="destructive" disabled={item.disabled} onclick={() => select(item)}>
							{#if item.icon}
								<item.icon class="lucide" />
							{/if}
							<span class="truncate">{item.label}</span>
						</DropdownMenu.Item>
					{/if}
				{/each}
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</div>
