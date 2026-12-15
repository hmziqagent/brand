<script lang="ts">
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: CalendarPrimitive.HeaderProps = $props();
</script>

<CalendarPrimitive.Header
	bind:ref
	class={cn(
		"flex h-(--cell-size) w-full items-center justify-center gap-2 text-sm font-medium",
		className
	)}
	{...restProps}
>
	{#snippet child({ props })}
		<div {...props}></div>
	{/snippet}
</CalendarPrimitive.Header>
