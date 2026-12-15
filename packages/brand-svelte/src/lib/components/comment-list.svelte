<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import * as Avatar from "$brand/ui/avatar/index.js";
	import Tag from "./tag.svelte";
	import { brandkit_comments_thread_author } from "$paraglide/messages/brandkit_comments_thread_author.js";
	import { brandkit_comments_thread_reply } from "$paraglide/messages/brandkit_comments_thread_reply.js";
	import type { ThreadComment } from "@hmziqrs/brand-core/data";
	import type { CommentListProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		comments,
		labels,
		item,
		onreply,
		class: className,
		...rest
	}: CommentListProps &
		Omit<HTMLAttributes<HTMLUListElement>, keyof CommentListProps | "children"> & {
			onreply?: (comment: ThreadComment) => void;
			item?: Snippet<[ThreadComment]>;
			class?: string;
		} = $props();

	const t = $derived({
		reply: labels?.reply ?? brandkit_comments_thread_reply(),
		author: labels?.author ?? brandkit_comments_thread_author(),
	});
	const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);
	const list = "flex flex-col gap-8 [&_ul]:mt-3 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-6 [&_ul]:border-s [&_ul]:ps-4 [&_ul_[data-slot=avatar]]:size-6";
</script>

{#snippet nested(c: ThreadComment)}
	{#if c.replies?.length}
		<ul data-slot="comment-list" class={cn(list)}>{@render thread(c.replies)}</ul>
	{/if}
{/snippet}

{#snippet thread(items: ThreadComment[])}
	{#each items as c (c.id)}
		<li class="flex gap-3">
			{#if item}
				<div class="flex min-w-0 flex-1 flex-col gap-2">
					{@render item(c)}
					{@render nested(c)}
				</div>
			{:else}
				<Avatar.Root>
					<Avatar.Fallback class="bg-transparent text-xs font-medium ring-1 ring-foreground/15">{initials(c.name)}</Avatar.Fallback>
				</Avatar.Root>
				<div class="flex min-w-0 flex-1 flex-col gap-2">
					<p class="flex flex-wrap items-center gap-2 text-sm"><span class="font-medium"><bdi>{c.name}</bdi></span>{#if c.author}<Tag>{t.author}</Tag>{/if}<span class="text-muted-foreground">{c.at}</span></p>
					<p class="text-sm [overflow-wrap:anywhere]">{c.body}</p>
					<div><button type="button" onclick={() => onreply?.(c)} class="rounded-control text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{t.reply}</button></div>
					{@render nested(c)}
				</div>
			{/if}
		</li>
	{/each}
{/snippet}

<ul {...rest} data-slot="comment-list" class={cn(list, className)}>{@render thread(comments)}</ul>
