<script lang="ts">
	import SettingsBlock from "./settings-block.svelte";
	import SettingsFooter from "./settings-footer.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { SettingsSectionProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		description,
		tone = "default",
		actions,
		footer,
		children,
		class: className,
		...rest
	}: Omit<SettingsSectionProps, "title" | "description"> &
		Omit<HTMLAttributes<HTMLElement>, "title" | "children"> & {
			title: Snippet | string;
			description?: Snippet | string;
			actions?: Snippet;
			footer?: Snippet;
			children: Snippet;
			class?: string;
		} = $props();

	const titleId = $props.id();
</script>

<section
	data-slot="settings-section"
	aria-labelledby={titleId}
	class={cn("flex flex-col gap-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-12", className)}
	{...rest}
>
	<div data-slot="settings-section-header" class="flex flex-col gap-2 lg:pt-6">
		<h2 id={titleId} class="text-base font-medium">
			{#if typeof title === "string"}{title}{:else}{@render title()}{/if}
		</h2>
		{#if description}
			<p class="max-w-prose text-sm text-muted-foreground">
				{#if typeof description === "string"}{description}{:else}{@render description()}{/if}
			</p>
		{/if}
		{#if actions}
			<div data-slot="settings-section-actions" class="flex flex-wrap items-center gap-2">
				{@render actions()}
			</div>
		{/if}
	</div>
	<SettingsBlock {tone}>
		<div data-slot="settings-section-rows" class="divide-y divide-border">
			{@render children()}
		</div>
		{#if footer}
			<SettingsFooter {tone} data-slot="settings-section-footer">
				{@render footer()}
			</SettingsFooter>
		{/if}
	</SettingsBlock>
</section>
