<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Textarea } from "$brand/ui/textarea/index.js";
	import { brandkit_comments_thread_add } from "$paraglide/messages/brandkit_comments_thread_add.js";
	import { brandkit_comments_thread_markdown } from "$paraglide/messages/brandkit_comments_thread_markdown.js";
	import { brandkit_comments_thread_placeholder } from "$paraglide/messages/brandkit_comments_thread_placeholder.js";
	import { brandkit_comments_thread_post } from "$paraglide/messages/brandkit_comments_thread_post.js";
	import { brandkit_comments_thread_replying_to } from "$paraglide/messages/brandkit_comments_thread_replying_to.js";
	import { brandkit_common_cancel } from "$paraglide/messages/brandkit_common_cancel.js";
	import type { ThreadComment } from "@hmziqrs/brand-core/data";
	import type { CommentComposerProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		labels,
		replyTo = $bindable(),
		onpost,
		class: className,
		...rest
	}: CommentComposerProps &
		Omit<HTMLAttributes<HTMLFormElement>, keyof CommentComposerProps | "children"> & {
			replyTo?: ThreadComment;
			class?: string;
		} = $props();

	const uid = $props.id();
	let draft = $state("");
	const t = $derived({
		add: labels?.add ?? brandkit_comments_thread_add(),
		replyingTo: labels?.replyingTo ?? ((name: string) => brandkit_comments_thread_replying_to({ name })),
		placeholder: labels?.placeholder ?? brandkit_comments_thread_placeholder(),
		markdown: labels?.markdown ?? brandkit_comments_thread_markdown(),
		post: labels?.post ?? brandkit_comments_thread_post(),
		cancel: labels?.cancel ?? brandkit_common_cancel(),
	});

	$effect(() => {
		if (replyTo) document.getElementById(`${uid}-box`)?.focus();
	});
</script>

<form
	{...rest}
	data-slot="comment-composer"
	class={cn("flex flex-col gap-3 rounded-card p-4 ring-1 ring-foreground/10", className)}
	onsubmit={(e) => {
		e.preventDefault();
		if (draft.trim()) {
			onpost?.(draft.trim(), replyTo);
			draft = "";
			replyTo = undefined;
		}
	}}
>
	<label for={`${uid}-box`} class="text-sm font-medium">
		{#if replyTo}{t.replyingTo(replyTo.name)} <button type="button" onclick={() => (replyTo = undefined)} class="ms-1 text-sm font-normal text-muted-foreground underline-offset-4 hover:underline">{t.cancel}</button>{:else}{t.add}{/if}
	</label>
	<Textarea id={`${uid}-box`} bind:value={draft} rows={3} placeholder={t.placeholder} />
	<div class="flex items-center justify-between gap-3"><span class="text-xs text-muted-foreground">{t.markdown}</span><Button type="submit" size="sm" disabled={!draft.trim()}>{t.post}</Button></div>
</form>
