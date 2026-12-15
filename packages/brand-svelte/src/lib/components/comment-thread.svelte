<script lang="ts" module>
	import type { ThreadComment } from "@hmziqrs/brand-core/data";
	export type { ThreadComment };
</script>

<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { CommentThreadProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import CommentList from "./comment-list.svelte";
	import CommentComposer from "./comment-composer.svelte";
	import { brandkit_comments_thread_title } from "$paraglide/messages/brandkit_comments_thread_title.js";

	let {
		comments,
		label,
		labels,
		composer = true,
		onpost,
		class: className,
		...rest
	}: Omit<CommentThreadProps, "composer"> &
		Omit<HTMLAttributes<HTMLElement>, keyof CommentThreadProps | "children"> & {
			composer?: boolean | Snippet;
			class?: string;
		} = $props();

	const uid = $props.id();
	const title = $derived(label ?? labels?.title ?? brandkit_comments_thread_title());
	let replyTo = $state<ThreadComment | undefined>();
	const count = $derived(comments.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0));
</script>

<section {...rest} data-slot="comment-thread" aria-labelledby={`${uid}-title`} class={cn("flex flex-col gap-6", className)}>
	<h2 id={`${uid}-title`} class="text-lg font-medium">{title} <span class="text-muted-foreground tabular-nums">{count}</span></h2>
	<CommentList {comments} {labels} onreply={(c) => (replyTo = c)} />
	{#if typeof composer === "function"}
		{@render composer()}
	{:else if composer}
		<CommentComposer {labels} bind:replyTo {onpost} />
	{/if}
</section>
