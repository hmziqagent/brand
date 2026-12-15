<script lang="ts">
	import { Checkbox } from "$brand/ui/checkbox/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { RowCheckboxProps } from "@hmziqrs/brand-core/props";
	import type { ComponentProps } from "svelte";

	let {
		checked = false,
		onCheckedChange,
		label,
		class: className,
		...rest
	}: RowCheckboxProps & Omit<ComponentProps<typeof Checkbox>, keyof RowCheckboxProps | "onCheckedChange" | "class"> & {
		onCheckedChange: (checked: boolean) => void;
		class?: string;
	} = $props();
</script>

<span class="relative inline-flex align-middle">
	<Checkbox
		data-slot="row-checkbox"
		{checked}
		onCheckedChange={(next) => onCheckedChange(next)}
		aria-label={label}
		class={cn("bg-background dark:bg-background transition-colors", className)}
		{...rest}
	/>
</span>
