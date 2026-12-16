<script lang="ts">
	import { brandkit_app_confirm_action_failed } from "$paraglide/messages/brandkit_app_confirm_action_failed.js";
	import { brandkit_app_confirm_action_type_to_confirm } from "$paraglide/messages/brandkit_app_confirm_action_type_to_confirm.js";
	import { brandkit_app_confirm_action_hint } from "$paraglide/messages/brandkit_app_confirm_action_hint.js";
	import { brandkit_common_cancel } from "$paraglide/messages/brandkit_common_cancel.js";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import * as AlertDialog from "$brand/ui/alert-dialog/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import FieldRow from "$brand/blocks/app/settings/field-row.svelte";
	import Notice from "$brand/components/notice.svelte";
	import { notify } from "./notify.js";
	import type { Snippet } from "svelte";
	import type { MessagePart } from "$paraglide/runtime.js";
	import type { FormResult } from "$brand/blocks/app/auth/types.js";
	import { authFieldClass } from "$brand/blocks/app/auth/field-class.js";
	import type { ConfirmActionProps } from "@hmziqrs/brand-core/props";

	let {
		open = $bindable(false),
		trigger,
		title,
		description,
		confirmLabel,
		cancelLabel,
		labels,
		tone = "destructive",
		confirmText,
		onConfirm,
		successMessage,
		returnFocus,
		class: className,
		...rest
	}: Omit<ConfirmActionProps, "title" | "description"> & Record<string, unknown> & {
		trigger?: Snippet<[Record<string, unknown>]>;
		title: Snippet | string;
		description: Snippet | string;
		onConfirm: () => Promise<FormResult>;
		class?: string;
	} = $props();

	let typed = $state("");
	let pending = $state(false);
	let error = $state<string | undefined>();
	let inputRef = $state<HTMLInputElement | null>(null);
	let opener: HTMLElement | null = null;
	let cancelRef = $state<HTMLButtonElement | null>(null);
	const uid = $props.id();
	const wordId = `${uid}-word`;

	const typedOk = $derived(confirmText === undefined || typed === confirmText);

	function onOpenAutoFocus(event: Event) {
		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		typed = "";
		error = undefined;
		event.preventDefault();
		requestAnimationFrame(() => (confirmText ? inputRef : cancelRef)?.focus());
	}

	function onEscapeKeydown(event: KeyboardEvent) {
		if (pending) event.preventDefault();
	}

	function focusAfterClose(event: Event) {
		if (returnFocus === false) {
			event.preventDefault();
			return;
		}
		const target =
			typeof returnFocus === "string"
				? document.querySelector<HTMLElement>(returnFocus)
				: returnFocus instanceof HTMLElement
					? returnFocus
					: opener;
		if (!target) return;
		event.preventDefault();
		requestAnimationFrame(() => target.focus());
	}

	async function confirm() {
		if (pending || !typedOk) return;
		pending = true;
		error = undefined;
		try {
			const result = await onConfirm();
			if (result) {
				error = result.message;
				return;
			}
			open = false;
			if (successMessage) notify.success(successMessage);
		} catch (err) {
			error = err instanceof Error ? err.message : text.failed;
		} finally {
			pending = false;
		}
	}
	const text = $derived({
		cancel: labels?.cancel ?? brandkit_common_cancel(),
		failed: labels?.failed ?? brandkit_app_confirm_action_failed(),
		hint: labels?.hint ?? brandkit_app_confirm_action_hint(),
	});

	function typeSegments(word: string) {
		const out: { text: string; strong: boolean }[] = [];
		let strong = false;
		for (const part of brandkit_app_confirm_action_type_to_confirm.parts({ word }) as MessagePart[]) {
			if (part.type === "markup-start") strong = part.name === "word";
			else if (part.type === "markup-end") strong = false;
			else if (part.type === "text") out.push({ text: part.value, strong });
		}
		return out;
	}
</script>

<AlertDialog.Root bind:open>
	{#if trigger}
		<AlertDialog.Trigger>
			{#snippet child({ props })}
				{@render trigger(props)}
			{/snippet}
		</AlertDialog.Trigger>
	{/if}
	<AlertDialog.Content
		data-slot="confirm-action"
		class={className}
		{...rest}
		onOpenAutoFocus={onOpenAutoFocus}
		onCloseAutoFocus={focusAfterClose}
		{onEscapeKeydown}
	>
		<AlertDialog.Header>
			<AlertDialog.Title>
				{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
			</AlertDialog.Title>
			<AlertDialog.Description>
				{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
			</AlertDialog.Description>
			{#if confirmText}
				{#snippet confirmLabelContent()}
					{#if labels?.typeToConfirm}{labels.typeToConfirm(confirmText)}{:else}{#each typeSegments(confirmText) as segment, i (i)}{#if segment.strong}<strong class="font-medium text-foreground">{segment.text}</strong>{:else}{segment.text}{/if}{/each}{/if}
				{/snippet}
				{#snippet confirmHint()}
					<span class="sr-only">{text.hint}</span>
				{/snippet}
				{#snippet confirmControl({ id, describedBy }: { id: string; describedBy: string | undefined })}
					<Input
						bind:ref={inputRef}
						class={authFieldClass}
						{id}
						bind:value={typed}
						autocomplete="off"
						spellcheck={false}
						aria-describedby={describedBy}
						onkeydown={(event) => {
							if (event.key !== "Enter") return;
							event.preventDefault();
							confirm();
						}}
					/>
				{/snippet}
				<FieldRow
					for={wordId}
					class="mt-2 text-start"
					label={confirmLabelContent}
					description={confirmHint}
					control={confirmControl}
				/>
			{/if}
		</AlertDialog.Header>
		{#if error}
			<Notice tone="destructive" title={error} />
		{/if}
		<AlertDialog.Footer>
			<AlertDialog.Cancel bind:ref={cancelRef} disabled={pending}>{cancelLabel ?? text.cancel}</AlertDialog.Cancel>
			<Button
				variant={tone === "destructive" ? "destructive" : "default"}
				disabled={pending || !typedOk}
				onclick={confirm}
			>
				{#if pending}
					<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
				{/if}
				{confirmLabel}
			</Button>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
