<script lang="ts">
	import { brandkit_kit_setting_row_saving } from "$paraglide/messages/brandkit_kit_setting_row_saving.js";
	import { brandkit_kit_setting_row_save_failed } from "$paraglide/messages/brandkit_kit_setting_row_save_failed.js";
	import { brandkit_common_saved } from "$paraglide/messages/brandkit_common_saved.js";
	import { brandkit_common_try_again } from "$paraglide/messages/brandkit_common_try_again.js";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import Marker from "$brand/components/marker.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import FieldRow from "./field-row.svelte";
	import { untrack, type Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { SettingRowProps } from "@hmziqrs/brand-core/props";

	type ControlAttrs = { id: string; describedBy: string | undefined };

	let {
		label,
		description,
		for: htmlFor,
		orientation = "vertical",
		error,
		status = "idle",
		onRetry,
		labels,
		children,
		class: className,
		...rest
	}: Omit<SettingRowProps, "label" | "description"> &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			label: Snippet | string;
			description?: Snippet | string;
			onRetry?: () => void;
			children: Snippet<[ControlAttrs]>;
			class?: string;
		} = $props();

	const labelSnippet = $derived(typeof label === "string" ? undefined : label);
	const descriptionSnippet = $derived(typeof description === "string" ? undefined : description);

	let savedVisible = $state(untrack(() => status === "saved"));
	$effect(() => {
		if (status !== "saved") {
			savedVisible = false;
			return;
		}
		savedVisible = true;
		const timer = setTimeout(() => (savedVisible = false), 2000);
		return () => clearTimeout(timer);
	});

	const shown = $derived(status === "saved" && !savedVisible ? "idle" : status);
	const text = $derived({
		saving: labels?.saving ?? brandkit_kit_setting_row_saving(),
		saved: labels?.saved ?? brandkit_common_saved(),
		saveFailed: labels?.saveFailed ?? brandkit_kit_setting_row_save_failed(),
		retry: labels?.retry ?? brandkit_common_try_again(),
	});
</script>

{#snippet labelContent()}
	{#if labelSnippet}{@render labelSnippet()}{:else}{label}{/if}
{/snippet}

{#snippet descriptionContent()}
	{#if descriptionSnippet}{@render descriptionSnippet()}{:else}{description}{/if}
{/snippet}

{#snippet errorContent()}
	{error}
{/snippet}

{#snippet controlContent(attrs: ControlAttrs)}
	{@render children(attrs)}
{/snippet}

{#snippet saveStatus()}
	<span data-save-status="saving" role="status" class="hidden group-data-[status=saving]/row:inline-flex items-center gap-2 text-sm text-muted-foreground">
		<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
		<span class="sr-only">{text.saving}</span>
	</span>
	<span data-save-status="saved" role="status" class="hidden group-data-[status=saved]/row:inline-flex items-center gap-2 text-sm text-success">
		<Marker filled class="text-success" />
		{text.saved}
	</span>
{/snippet}

{#snippet saveError()}
	<p data-save-status="error" class="hidden group-data-[status=error]/row:inline-flex flex-wrap items-center gap-2 text-sm text-destructive">
		{text.saveFailed}
		{#if onRetry}<Button type="button" variant="link" size="sm" class="h-auto p-0" onclick={onRetry}>{text.retry}</Button>{/if}
	</p>
{/snippet}

{#snippet statusContent()}
	{@render saveStatus()}
	{@render saveError()}
{/snippet}

<FieldRow
	for={htmlFor}
	{orientation}
	controlSlot="setting-row-control"
	data-status={shown}
	class={cn("group/row px-4 py-4 sm:px-6", className)}
	label={labelContent}
	description={description ? descriptionContent : undefined}
	error={error ? errorContent : undefined}
	status={shown === "idle" ? undefined : statusContent}
	control={controlContent}
	data-slot="setting-row"
	{...rest}
/>
