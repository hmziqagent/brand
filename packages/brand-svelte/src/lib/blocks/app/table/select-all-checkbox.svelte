<script lang="ts">
	import { brandkit_app_select_all_checkbox_label } from "$paraglide/messages/brandkit_app_select_all_checkbox_label.js";
	import { Checkbox } from "$brand/ui/checkbox/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { SelectAllCheckboxProps } from "@hmziqrs/brand-core/props";
	import type { ComponentProps } from "svelte";

	let {
		checked = false,
		indeterminate = false,
		onCheckedChange,
		label,
		labels,
		class: className,
		...rest
	}: SelectAllCheckboxProps & Omit<ComponentProps<typeof Checkbox>, keyof SelectAllCheckboxProps | "onCheckedChange" | "class"> & {
		onCheckedChange: (checked: boolean) => void;
		class?: string;
	} = $props();
</script>

<span class="relative inline-flex align-middle">
	<Checkbox
		data-slot="select-all-checkbox"
		{checked}
		{indeterminate}
		onCheckedChange={(next) => onCheckedChange(next)}
		aria-label={label ?? labels?.label ?? brandkit_app_select_all_checkbox_label()}
		class={cn("bg-background dark:bg-background transition-colors data-indeterminate:border-primary data-indeterminate:bg-primary", className)}
		{...rest}
	/>
</span>
