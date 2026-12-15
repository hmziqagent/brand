<script lang="ts" module>
	import type { Component } from "svelte";
	import type { NotificationItem } from "@hmziqrs/brand-core/data";

	export type Notice = NotificationItem & { icon?: Component };
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import ListRow from "./list-row.svelte";
	import Marker from "./marker.svelte";
	import { brandkit_notifications_list_mark_all_read } from "$paraglide/messages/brandkit_notifications_list_mark_all_read.js";
	import { brandkit_notifications_list_new_count } from "$paraglide/messages/brandkit_notifications_list_new_count.js";
	import { brandkit_notifications_list_title } from "$paraglide/messages/brandkit_notifications_list_title.js";
	import { brandkit_notifications_list_unread } from "$paraglide/messages/brandkit_notifications_list_unread.js";
	import type { NotificationListProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		label,
		labels,
		readable,
		onread,
		class: className,
		...rest
	}: Omit<NotificationListProps, "items"> &
		Omit<HTMLAttributes<HTMLElement>, keyof NotificationListProps | "children"> & {
			items: Notice[];
			class?: string;
		} = $props();

	const days = $derived([...new Set(items.map((i) => i.day))]);
	const unread = $derived(items.filter((i) => i.unread));
	const title = $derived(label ?? labels?.title ?? brandkit_notifications_list_title());
	const newCount = $derived(labels?.newCount ?? ((count: number) => brandkit_notifications_list_new_count({ count })));
	const markAllRead = $derived(labels?.markAllRead ?? brandkit_notifications_list_mark_all_read());
	const unreadLabel = $derived(labels?.unread ?? brandkit_notifications_list_unread());
	const canRead = $derived(readable ?? Boolean(onread));
</script>

<section {...rest} data-slot="notification-list" aria-label={title} class={cn("flex flex-col overflow-hidden rounded-card ring-1 ring-foreground/10", className)}>
	<header class="flex items-center justify-between gap-3 border-b px-4 py-3">
		<h2 class="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{title}{#if unread.length}<span class="ms-2 text-muted-foreground tabular-nums">{newCount(unread.length)}</span>{/if}</h2>
		{#if canRead}<Button variant="ghost" size="sm" disabled={!unread.length} onclick={() => onread?.(unread.map((i) => i.id))}>{markAllRead}</Button>{/if}
	</header>
	{#each days as day, di (di)}
		<h3 class="px-4 pt-3 pb-1 text-xs font-medium text-muted-foreground">{day}</h3>
		<ul class="flex flex-col pb-2">
			{#each items.filter((i) => i.day === day) as n (n.id)}
				<li>
					<ListRow href={n.href} class="px-4 py-3">
						{#snippet leading()}<span class="grid size-7 shrink-0 place-items-center rounded-control border text-muted-foreground [&_svg]:size-4">{#if n.icon}<n.icon class="lucide" />{/if}</span>{/snippet}
						{#snippet title()}<span class={cn("text-sm", n.unread ? "font-medium text-foreground" : "text-muted-foreground")}><bdi>{n.title}</bdi></span>{/snippet}
						{#snippet meta()}{#if n.body}<span class="truncate text-sm text-muted-foreground">{n.body}</span>{/if}{/snippet}
						{#snippet actions()}<span class="flex flex-col items-end gap-2 text-xs text-muted-foreground">{n.at}{#if n.unread}<Marker filled class="text-brand-ink" /><span class="sr-only">{unreadLabel}</span>{/if}</span>{/snippet}
					</ListRow>
				</li>
			{/each}
		</ul>
	{/each}
</section>
