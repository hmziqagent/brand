<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import { cn } from "$brand/brand-utils.js";
	import type { RailNavItem, RailNavProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		current,
		numbered = false,
		kind = "location",
		"data-slot": slot = "rail-nav",
		item,
		after,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLUListElement>, "class"> &
		RailNavProps & {
			class?: string;
			item?: Snippet<[RailNavItem, number, boolean]>;
			after?: Snippet<[RailNavItem, number]>;
		} = $props();

	const locale = brandLocale();
</script>

<ul {...rest} data-slot={slot} class={cn("flex flex-col border-s", className)}>
	{#each items as entry, i (entry.id)}
		{@const on = entry.id === current}
		<li {...entry.itemAttrs ?? {}}>
			<a
				{...entry.linkAttrs ?? {}}
				href={entry.href ?? `#${entry.id}`}
				target={entry.external ? "_blank" : undefined}
				rel={entry.external ? "noreferrer" : undefined}
				aria-current={on ? kind : undefined}
				class={cn(
					"-ms-px flex items-center gap-3 border-s border-transparent py-2 ps-4 text-muted-foreground no-underline transition-colors outline-none hover:text-foreground focus-visible:text-foreground aria-[current]:border-primary aria-[current]:text-foreground motion-reduce:transition-none",
					entry.depth === 3 && "ps-8 text-sm",
				)}
			>
				{#if numbered}<span class="min-w-6 text-xs font-medium tabular-nums text-brand-ink">{formatNumber(i + 1, locale, { minimumIntegerDigits: 2 })}</span>{/if}
				{#if item}{@render item(entry, i, on)}{:else}<span data-rail-label>{entry.label}</span>{/if}
				{#if entry.external}<ArrowUpRight class="size-4 opacity-70" aria-hidden="true" />{/if}
			</a>
			{#if on && after}{@render after(entry, i)}{/if}
		</li>
	{/each}
</ul>
