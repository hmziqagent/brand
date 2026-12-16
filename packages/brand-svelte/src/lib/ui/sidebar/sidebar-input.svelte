<script lang="ts">
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof Input> = $props();
</script>

<Input
	bind:ref
	bind:value
	data-slot="sidebar-input"
	data-sidebar="input"
	class={cn("bg-background h-8 w-full shadow-none group-data-[variant=floating]:rounded-card-inner", className)}
	{...restProps}
/>
