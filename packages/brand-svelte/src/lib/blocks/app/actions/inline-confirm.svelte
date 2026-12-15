<script lang="ts">
	import { brandkit_app_inline_confirm_question } from "$paraglide/messages/brandkit_app_inline_confirm_question.js";
	import { brandkit_app_inline_confirm_yes } from "$paraglide/messages/brandkit_app_inline_confirm_yes.js";
	import { brandkit_common_cancel } from "$paraglide/messages/brandkit_common_cancel.js";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { tick, type Snippet } from "svelte";
	import type { InlineConfirmProps } from "@hmziqrs/brand-core/props";

	let {
		trigger,
		confirm,
		onConfirm,
		destructive = false,
		labels,
		class: className,
		...rest
	}: InlineConfirmProps & {
		trigger: Snippet<[{ open: () => void }]>;
		confirm?: Snippet<[{ confirm: () => void; cancel: () => void }]>;
		class?: string;
	} & Record<string, unknown> = $props();

	let pending = $state(false);
	let triggerEl: HTMLElement | undefined = $state();
	let groupEl: HTMLElement | undefined = $state();

	const text = $derived({
		question: labels?.question ?? brandkit_app_inline_confirm_question(),
		confirm: labels?.confirm ?? brandkit_app_inline_confirm_yes(),
		cancel: labels?.cancel ?? brandkit_common_cancel(),
	});

	async function open() {
		pending = true;
		await tick();
		groupEl?.querySelector<HTMLElement>("button")?.focus();
	}

	async function close() {
		pending = false;
		await tick();
		triggerEl?.querySelector<HTMLElement>("button, a[href]")?.focus();
	}

	function finish() {
		onConfirm();
		close();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== "Escape") return;
		event.preventDefault();
		close();
	}

	function escapeKey(node: HTMLElement) {
		node.addEventListener("keydown", onKeydown);
		return () => node.removeEventListener("keydown", onKeydown);
	}
</script>

<div data-slot="inline-confirm" class={cn("inline-flex flex-wrap items-center gap-2", className)} {...rest}>
	{#if pending}
		<div bind:this={groupEl} role="group" class="inline-flex flex-wrap items-center gap-2" {@attach escapeKey}>
			{#if confirm}
				{@render confirm({ confirm: finish, cancel: close })}
			{:else}
				<span class="text-sm">{text.question}</span>
				<Button type="button" size="sm" variant={destructive ? "destructive" : "default"} onclick={finish}>{text.confirm}</Button>
				<Button type="button" size="sm" variant="ghost" onclick={close}>{text.cancel}</Button>
			{/if}
		</div>
	{:else}
		<span bind:this={triggerEl} class="inline-flex">
			{@render trigger({ open })}
		</span>
	{/if}
</div>
