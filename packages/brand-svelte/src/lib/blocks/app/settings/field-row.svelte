<script lang="ts">
	import * as Field from "$brand/ui/field/index.js";
	import * as Item from "$brand/ui/item/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { FieldRowProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	type ControlAttrs = { id: string; describedBy: string | undefined };

	let {
		for: htmlFor,
		orientation = "vertical",
		controlSlot = "field-row-control",
		label,
		beside,
		description,
		error,
		status,
		control,
		class: className,
		...rest
	}: FieldRowProps &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			label: Snippet;
			beside?: Snippet;
			description?: Snippet;
			error?: Snippet;
			status?: Snippet;
			control: Snippet<[ControlAttrs]>;
			class?: string;
		} = $props();

	const uid = $props.id();
	const controlId = $derived(htmlFor ?? `${uid}-control`);
	const descriptionId = $derived(`${controlId}-description`);
	const errorId = $derived(`${controlId}-error`);
	const statusId = $derived(`${controlId}-status`);
	const describedBy = $derived(
		[description ? descriptionId : undefined, error ? errorId : undefined, status ? statusId : undefined]
			.filter((id): id is string => id !== undefined)
			.join(" ") || undefined,
	);
</script>

{#snippet labelElement()}
	{#if beside}
		<div class="flex items-center justify-between gap-2">
			<Field.Label for={controlId}>{@render label()}</Field.Label>
			{@render beside()}
		</div>
	{:else}
		<Field.Label for={controlId}>{@render label()}</Field.Label>
	{/if}
{/snippet}

{#snippet descriptionElement()}
	{#if description}
		<Field.Description id={descriptionId}>{@render description()}</Field.Description>
	{/if}
{/snippet}

{#snippet errorElement()}
	{#if error}
		<Field.Error id={errorId}>{@render error()}</Field.Error>
	{/if}
{/snippet}

{#snippet statusElement()}
	{#if status}
		<div id={statusId} class="flex flex-wrap items-center gap-2">
			{@render status()}
		</div>
	{/if}
{/snippet}

{#if orientation === "horizontal"}
	<Item.Root
		data-slot="field-row"
		data-orientation={orientation}
		class={cn("gap-3 rounded-none border-0 *:w-auto sm:flex-row sm:items-center sm:justify-between sm:gap-8", className)}
		{...rest}
	>
		<Item.Content class="min-w-0">
			{@render labelElement()}
			{@render descriptionElement()}
		</Item.Content>
		<Item.Actions
			data-slot={controlSlot}
			class="min-w-0 max-w-full flex-col items-start sm:max-w-[60%] sm:shrink-0 sm:items-end-safe"
		>
			<div class="flex min-w-0 max-w-full flex-wrap items-center gap-2 sm:justify-end *:data-[slot=button]:whitespace-normal">
				{@render control({ id: controlId, describedBy })}
				{@render statusElement()}
			</div>
			{@render errorElement()}
		</Item.Actions>
	</Item.Root>
{:else}
	<Field.Field
		orientation="vertical"
		data-slot="field-row"
		data-orientation={orientation}
		class={cn("gap-2 [&>*]:max-w-full [&>*]:min-w-0", className)}
		{...rest}
	>
		{@render labelElement()}
		<div data-slot={controlSlot} class="min-w-0 max-w-full">
			{@render control({ id: controlId, describedBy })}
		</div>
		{@render descriptionElement()}
		{@render errorElement()}
		{@render statusElement()}
	</Field.Field>
{/if}
