<script lang="ts">
	import { brandkit_kit_form_actions_save_changes } from "$paraglide/messages/brandkit_kit_form_actions_save_changes.js";
	import { brandkit_kit_form_actions_unsaved } from "$paraglide/messages/brandkit_kit_form_actions_unsaved.js";
	import { brandkit_common_saving } from "$paraglide/messages/brandkit_common_saving.js";
	import { brandkit_common_saved } from "$paraglide/messages/brandkit_common_saved.js";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import Marker from "$brand/components/marker.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import FormFooter from "./form-footer.svelte";
	import type { FormActionsProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { untrack } from "svelte";

	let {
		dirty,
		pending,
		saved = false,
		error,
		cancel,
		secondary,
		submitLabel,
		labels,
		form,
		class: className,
		...rest
	}: FormActionsProps &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			cancel?: Snippet<[disabled: boolean]>;
			secondary?: Snippet;
			class?: string;
		} = $props();

	let inBrowser = $state(false);
	$effect(() => {
		inBrowser = true;
	});
	const saveDisabled = $derived(pending || (!error && inBrowser && !dirty));

	let savedVisible = $state(untrack(() => saved));
	$effect(() => {
		if (!saved) {
			savedVisible = false;
			return;
		}
		savedVisible = true;
		const timer = setTimeout(() => (savedVisible = false), 4000);
		return () => clearTimeout(timer);
	});
	const showStatus = $derived(savedVisible || (dirty && !pending));
	const text = $derived({
		saveChanges: labels?.saveChanges ?? brandkit_kit_form_actions_save_changes(),
		saving: labels?.saving ?? brandkit_common_saving(),
		saved: labels?.saved ?? brandkit_common_saved(),
		unsaved: labels?.unsaved ?? brandkit_kit_form_actions_unsaved(),
	});
</script>

{#snippet statusContent()}
	{#if savedVisible}
		<span role="status" class="inline-flex items-center gap-2 text-success">
			<Marker filled class="text-success" />
			{text.saved}
		</span>
	{:else}
		<Marker class="text-warning" />
		{text.unsaved}
	{/if}
{/snippet}

{#snippet actionButtons()}
	{@render secondary?.()}
	{#if dirty || pending}
		{@render cancel?.(pending)}
	{/if}
	<Button type="submit" form={form} disabled={saveDisabled}>
		{#if pending}
			<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
			{text.saving}
		{:else}
			{submitLabel ?? text.saveChanges}
		{/if}
	</Button>
{/snippet}

<FormFooter
	data-slot="form-actions"
	class={className}
	{error}
	status={showStatus ? statusContent : undefined}
	actions={actionButtons}
	{...rest}
/>
