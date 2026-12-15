<script lang="ts">
	import { brandkit_common_close } from "$paraglide/messages/brandkit_common_close.js";
	import { Dialog as DialogPrimitive } from "bits-ui";
	import { Button } from "$brand/ui/button/index.js";
	import { cn, type WithElementRef } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		labels,
		children,
		showCloseButton = false,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		showCloseButton?: boolean;
		labels?: Partial<{ close: string }>;
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="dialog-footer"
	class={cn("gap-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
	{...restProps}
>
	{@render children?.()}
	{#if showCloseButton}
		<DialogPrimitive.Close>
			{#snippet child({ props })}
				<Button variant="outline" {...props}>{labels?.close ?? brandkit_common_close()}</Button>
			{/snippet}
		</DialogPrimitive.Close>
	{/if}
</div>
