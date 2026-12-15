<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { channelValueIsLtr, contactPageClasses as c } from "@hmziqrs/brand-core/contact-page";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import type { ChannelCardProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import IconTile from "./icon-tile.svelte";
	import CopyButton from "./copy-button.svelte";
	import { brandkit_common_open } from "$paraglide/messages/brandkit_common_open.js";
	import { brandkit_common_copy } from "$paraglide/messages/brandkit_common_copy.js";
	import { brandkit_kit_contact_opens_new_tab } from "$paraglide/messages/brandkit_kit_contact_opens_new_tab.js";

	let {
		href,
		label,
		value,
		summary,
		external,
		primary = false,
		copy = false,
		copyText,
		openLabel,
		copyLabel,
		variant = "card",
		labels,
		icon,
		action,
		class: className,
		...rest
	}: ChannelCardProps &
		Omit<HTMLAttributes<HTMLDivElement>, keyof ChannelCardProps | "class"> & {
			class?: string;
			icon?: Snippet;
			action?: Snippet;
		} = $props();

	const site = brandSite();
	const tab = $derived(external ?? (/^https?:\/\//i.test(href) && site.isExternal(href)));
	const open = $derived(openLabel ?? labels?.open ?? brandkit_common_open());
	const copyName = $derived(copyLabel ?? labels?.copy ?? brandkit_common_copy());
	const opensNewTab = $derived(labels?.opensNewTab ?? brandkit_kit_contact_opens_new_tab());
	const ltr = $derived(value !== undefined && channelValueIsLtr(value));
	const text = $derived(copyText ?? value ?? "");
	const row = $derived(variant === "row");
</script>

<div data-slot="channel-card" data-variant={variant} class={cn(row ? "relative col-span-3 grid grid-cols-subgrid items-center gap-y-1 border-b px-1 py-4 transition-colors hover:bg-muted motion-reduce:transition-none" : cn(c.card, primary ? c.cardPrimary : c.cardDefault), className)} {...rest}>
	{#if row}
		<span class="row-span-3 grid h-10 min-w-10 place-items-center justify-self-start rounded-control border">{#if icon}{@render icon()}{/if}</span>
		<a href={href} target={tab ? "_blank" : undefined} rel={tab ? "noopener noreferrer" : undefined} class={cn("col-start-2 font-medium no-underline after:absolute after:inset-0 hover:underline", recipes.focusRing)}>
			{label}
			{#if tab}<span class="sr-only"> {opensNewTab}</span>{/if}
		</a>
		<span class={cn("col-start-3 row-span-3 row-start-1 inline-flex items-center gap-2", recipes.type.small)}>
			{#if action}{@render action()}{:else}{open}{#if tab}<ArrowUpRight class="size-4" aria-hidden="true" />{/if}{/if}
		</span>
		{#if summary}<span class={cn("col-start-2", recipes.type.small)}>{summary}</span>{/if}
		{#if value !== undefined}<span dir={ltr ? "ltr" : undefined} class="col-start-2 truncate text-sm text-foreground">{value}</span>{/if}
	{:else}
		<span class={c.cardTop}>
			{#if icon}<IconTile class={c.tile}>{@render icon()}</IconTile>{/if}
			<span class={primary ? c.openPrimary : c.open}>
				{#if action}{@render action()}{:else}{open}{#if tab}<ArrowUpRight class="size-4" aria-hidden="true" />{/if}{/if}
			</span>
		</span>
		<div class={c.cardBottom}>
			<div class={c.cardMeta}>
				<a href={href} target={tab ? "_blank" : undefined} rel={tab ? "noopener noreferrer" : undefined} class={c.cardLink}>
					{label}
					{#if tab}<span class="sr-only"> {opensNewTab}</span>{/if}
				</a>
				{#if summary}<span class="truncate text-base text-muted-foreground">{summary}</span>{/if}
				{#if value !== undefined}<span dir={ltr ? "ltr" : undefined} class={primary ? c.valuePrimary : c.valueDefault}>{value}</span>{/if}
			</div>
			{#if copy}<CopyButton text={text} label={copyName} class="relative z-10" />{/if}
		</div>
	{/if}
</div>
