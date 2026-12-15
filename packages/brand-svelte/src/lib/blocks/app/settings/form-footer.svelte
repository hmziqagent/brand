<script lang="ts">
	import Notice from "$brand/components/notice.svelte";
	import SettingsFooter from "./settings-footer.svelte";
	import type { FormFooterProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		error,
		status,
		actions,
		class: className,
		...rest
	}: FormFooterProps &
		Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
			status?: Snippet;
			actions?: Snippet;
			class?: string;
		} = $props();
</script>

<SettingsFooter data-slot="form-footer" class={className} {status} {actions} {...rest}>
	{#if error}
		<div class="mb-4">
			<Notice tone="destructive" title={error} />
		</div>
	{/if}
</SettingsFooter>
