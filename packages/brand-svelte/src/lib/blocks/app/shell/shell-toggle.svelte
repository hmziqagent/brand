<script lang="ts">
	import { brandkit_app_shell_open_menu } from "$paraglide/messages/brandkit_app_shell_open_menu.js";
	import { brandkit_app_shell_collapse_menu } from "$paraglide/messages/brandkit_app_shell_collapse_menu.js";
	import PanelLeft from "@lucide/svelte/icons/panel-left";
	import { Button } from "$brand/ui/button/index.js";
	import { useSidebar } from "$brand/ui/sidebar/index.js";
	import { cn } from "$brand/brand-utils.js";

	type ShellToggleLabels = {
		open: string;
		collapse: string;
	};

	let { class: className, labels }: { class?: string; labels?: Partial<ShellToggleLabels> } = $props();

	const sidebar = useSidebar();

	const collapse = $derived(sidebar.state === "expanded" && !sidebar.isMobile);
	const text = $derived({
		open: labels?.open ?? brandkit_app_shell_open_menu(),
		collapse: labels?.collapse ?? brandkit_app_shell_collapse_menu(),
	});
</script>

<Button
	variant="ghost"
	size="icon-sm"
	data-sidebar="trigger"
	class={cn("shrink-0", className)}
	onclick={() => sidebar.toggle()}
>
	<PanelLeft class="lucide cn-rtl-flip" aria-hidden="true" />
	<span class="sr-only" hidden={collapse}>{text.open}</span>
	<span class="sr-only" hidden={!collapse}>{text.collapse}</span>
</Button>
