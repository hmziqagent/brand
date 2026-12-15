<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { Tabs } from "bits-ui";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { LineTab } from "@hmziqrs/brand-core/data";
	import type { LineTabsProps } from "@hmziqrs/brand-core/props";

	let { tabs, value = $bindable(tabs[0]?.value ?? ""), label, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class" | "id"> & { id?: string } & Omit<LineTabsProps, "tabs"> & { tabs: (LineTab & { content: Snippet })[]; class?: string } = $props();
</script>

<Tabs.Root bind:value {...rest} data-slot="line-tabs" class={cn("flex flex-col gap-6", className)}>
	<Tabs.List aria-label={label} class="flex gap-6 overflow-x-auto border-b">
		{#each tabs as t (t.value)}
			<Tabs.Trigger value={t.value} class="-mb-px flex shrink-0 items-center gap-2 border-b-2 border-transparent py-3 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:border-primary data-[state=active]:text-foreground">
				{t.label}{#if t.count !== undefined}<span class="rounded-full bg-foreground/8 px-2 py-1 text-xs leading-none tabular-nums">{t.count}</span>{/if}
			</Tabs.Trigger>
		{/each}
	</Tabs.List>
	{#each tabs as t (t.value)}
		<Tabs.Content value={t.value} class="outline-none">{@render t.content()}</Tabs.Content>
	{/each}
</Tabs.Root>
