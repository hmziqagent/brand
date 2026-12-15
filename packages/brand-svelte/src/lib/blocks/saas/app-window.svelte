<script lang="ts">
	import Lock from "@lucide/svelte/icons/lock";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";

	let {
		url,
		class: className,
		children,
	}: { url: string; class?: string; children: Snippet } = $props();
</script>

<div data-slot="app-window" class={cn("min-w-0 overflow-hidden rounded-card border bg-background", className)}>
	<div class="grid h-10 grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 border-b px-4">
		<span class="flex gap-2" aria-hidden="true">
			{#each [0, 1, 2] as i (i)}
				<i class="size-3 rounded-full border-[1.5px] border-foreground/20"></i>
			{/each}
		</span>
		<span class="mx-auto flex h-7 max-w-full min-w-0 items-center gap-2 rounded-control border px-3 text-xs text-muted-foreground">
			<Lock class="lucide size-3 shrink-0" />
			<span class="truncate">{url}</span>
		</span>
	</div>
	{@render children()}
</div>
