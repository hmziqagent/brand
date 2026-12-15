<script lang="ts">
	import FieldRow from "$brand/blocks/app/settings/field-row.svelte";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		label,
		for: fieldFor,
		error,
		beside,
		class: className,
		children,
		...rest
	}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
		label: string;
		for?: string;
		error?: string;
		beside?: Snippet;
		class?: string;
		children: Snippet<[{ id: string; describedBy: string | undefined }]>;
	} = $props();
</script>

{#snippet labelContent()}
	{label}
{/snippet}

{#snippet errorContent()}
	{error}
{/snippet}

{#snippet controlContent(attrs: { id: string; describedBy: string | undefined })}
	{@render children(attrs)}
{/snippet}

<FieldRow
	for={fieldFor}
	data-slot="auth-field"
	{beside}
	label={labelContent}
	error={error ? errorContent : undefined}
	control={controlContent}
	class={className}
	{...rest}
/>
