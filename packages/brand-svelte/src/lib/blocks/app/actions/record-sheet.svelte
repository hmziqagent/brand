<script lang="ts">
	import { brandkit_kit_form_actions_save_changes } from "$paraglide/messages/brandkit_kit_form_actions_save_changes.js";
	import { brandkit_app_record_sheet_discard_title } from "$paraglide/messages/brandkit_app_record_sheet_discard_title.js";
	import { brandkit_app_record_sheet_discard_description } from "$paraglide/messages/brandkit_app_record_sheet_discard_description.js";
	import { brandkit_app_record_sheet_keep_editing } from "$paraglide/messages/brandkit_app_record_sheet_keep_editing.js";
	import { brandkit_app_record_sheet_discard } from "$paraglide/messages/brandkit_app_record_sheet_discard.js";
	import { brandkit_common_cancel } from "$paraglide/messages/brandkit_common_cancel.js";
	import { brandkit_common_close } from "$paraglide/messages/brandkit_common_close.js";
	import X from "@lucide/svelte/icons/x";
	import * as AlertDialog from "$brand/ui/alert-dialog/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import * as Sheet from "$brand/ui/sheet/index.js";
	import FormActions from "$brand/blocks/app/settings/form-actions.svelte";
	import { cn } from "$brand/brand-utils.js";
	import { notify } from "./notify.js";
	import { createSubscriber } from "svelte/reactivity";
	import type { Snippet } from "svelte";
	import type { RecordSheetProps } from "@hmziqrs/brand-core/props";

	let {
		open = $bindable(false),
		title,
		description,
		dirty,
		pending,
		error,
		submitLabel,
		successMessage,
		labels,
		formId,
		breakpoint = 768,
		children,
		class: className,
		...rest
	}: Omit<RecordSheetProps, "title" | "description"> & Record<string, unknown> & {
		open?: boolean;
		title: Snippet | string;
		description?: Snippet | string;
		children: Snippet;
		class?: string;
	} = $props();

	const onDesktop = createSubscriber((update) => {
		const query = window.matchMedia(`(min-width: ${breakpoint}px)`);
		const change = () => update();
		query.addEventListener("change", change);
		return () => query.removeEventListener("change", change);
	});
	const side = $derived.by(() => {
		onDesktop();
		return typeof window === "undefined" || window.matchMedia(`(min-width: ${breakpoint}px)`).matches
			? "right"
			: "bottom";
	});

	let asking = $state(false);

	let wasPending = false;
	$effect(() => {
		const settled = wasPending && !pending && !error;
		wasPending = pending;
		if (settled && successMessage) notify.success(successMessage);
	});

	let opener: HTMLElement | null = null;

	function onOpenAutoFocus() {
		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	}

	function requestClose() {
		if (pending || !open) return;
		if (dirty) {
			asking = true;
			return;
		}
		open = false;
	}

	function discard() {
		asking = false;
		open = false;
		window.setTimeout(() => {
			if (document.activeElement && document.activeElement !== document.body) return;
			opener?.focus();
		}, 250);
	}

	function onEscapeKeydown(event: KeyboardEvent) {
		if (!open) return;
		event.preventDefault();
		requestClose();
	}

	function onInteractOutside(event: PointerEvent) {
		if (!open) return;
		event.preventDefault();
		requestClose();
	}
	const text = $derived({
		saveChanges: labels?.saveChanges ?? brandkit_kit_form_actions_save_changes(),
		cancel: labels?.cancel ?? brandkit_common_cancel(),
		close: labels?.close ?? brandkit_common_close(),
		discardTitle: labels?.discardTitle ?? brandkit_app_record_sheet_discard_title(),
		discardDescription: labels?.discardDescription ?? brandkit_app_record_sheet_discard_description(),
		keepEditing: labels?.keepEditing ?? brandkit_app_record_sheet_keep_editing(),
		discard: labels?.discard ?? brandkit_app_record_sheet_discard(),
	});
</script>

{#snippet titleText()}
	{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
{/snippet}

<Sheet.Root bind:open>
	<Sheet.Content
		data-slot="record-sheet"
		{side}
		showCloseButton={false}
		class={cn("data-[side=right]:sm:max-w-md data-[side=bottom]:max-h-[92dvh]", className)}
		{onOpenAutoFocus}
		{onEscapeKeydown}
		{onInteractOutside}
		{...rest}
	>
		<Sheet.Header class="border-b border-border pe-12">
			<Sheet.Title>{@render titleText()}</Sheet.Title>
			{#if description}
				<Sheet.Description>
					{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
				</Sheet.Description>
			{:else}
				<Sheet.Description class="sr-only">{@render titleText()}</Sheet.Description>
			{/if}
		</Sheet.Header>
		<div class="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
			{@render children()}
		</div>
		<Sheet.Footer class="gap-0 p-0">
			<FormActions {dirty} {pending} {error} submitLabel={submitLabel ?? text.saveChanges} form={formId}>
				{#snippet cancel()}
					<Button type="button" variant="outline" disabled={pending} onclick={requestClose}>
						{text.cancel}
					</Button>
				{/snippet}
			</FormActions>
		</Sheet.Footer>
		<Button
			variant="ghost"
			size="icon-sm"
			class="absolute top-4 end-4"
			disabled={pending}
			onclick={requestClose}
		>
			<X class="lucide" />
			<span class="sr-only">{text.close}</span>
		</Button>
	</Sheet.Content>
</Sheet.Root>

<AlertDialog.Root bind:open={asking}>
	<AlertDialog.Content size="sm" data-slot="record-sheet-discard">
		<AlertDialog.Header>
			<AlertDialog.Title>{text.discardTitle}</AlertDialog.Title>
			<AlertDialog.Description>{text.discardDescription}</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>{text.keepEditing}</AlertDialog.Cancel>
			<AlertDialog.Action variant="destructive" onclick={discard}>{text.discard}</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
