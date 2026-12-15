<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { SegmentedProps } from "@hmziqrs/brand-core/props";

	let {
		label,
		options,
		value,
		onvaluechange,
		onValueChange,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & Omit<SegmentedProps, "options"> & {
		options: readonly { value: string; label: Snippet | string }[];
		onValueChange?: (value: string) => void;
		class?: string;
	} = $props();
</script>

<div {...rest} data-slot="segmented" role="group" aria-label={label} class={cn("inline-flex h-9 w-fit max-w-full min-w-0 items-center gap-1 overflow-x-auto rounded-control border p-1", className)}>
	{#each options as o (o.value)}
		<button
			type="button"
			aria-pressed={o.value === value}
			onclick={() => (onvaluechange ?? onValueChange)?.(o.value)}
			class="inline-flex h-full items-center justify-center rounded-control-inner px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-primary/10 aria-pressed:text-brand-ink dark:aria-pressed:bg-primary/20"
		>
			{#if typeof o.label === "string"}{o.label}{:else}{@render o.label()}{/if}
		</button>
	{/each}
</div>
