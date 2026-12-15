<script lang="ts">
	import { brandkit_kit_sidebar_toggle } from "$paraglide/messages/brandkit_kit_sidebar_toggle.js";
	import PanelLeftIcon from '@lucide/svelte/icons/panel-left';
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { useSidebar } from "./context.svelte.js";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		class: className,
		onclick,
		labels,
		...restProps
	}: ComponentProps<typeof Button> & {
		onclick?: (e: MouseEvent) => void;
		labels?: Partial<{ toggle: string }>;
	} = $props();

	const sidebar = useSidebar();
</script>

<Button
	bind:ref
	data-sidebar="trigger"
	data-slot="sidebar-trigger"
	variant="ghost"
	size="icon-sm"
	class={cn(className)}
	type="button"
	onclick={(e) => {
		onclick?.(e);
		sidebar.toggle();
	}}
	{...restProps}
>
	<PanelLeftIcon class="lucide cn-rtl-flip" />
	<span class="sr-only">{labels?.toggle ?? brandkit_kit_sidebar_toggle()}</span>
</Button>
