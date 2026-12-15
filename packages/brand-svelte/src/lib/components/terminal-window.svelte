<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import SquareTerminal from "@lucide/svelte/icons/square-terminal";
	import type { TerminalWindowProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import WindowChrome from "./window-chrome.svelte";

	let {
		title,
		icon,
		actions,
		class: className,
		children,
		...rest
	}: Omit<TerminalWindowProps, "title"> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof TerminalWindowProps> & {
			title: Snippet | string;
			icon?: Snippet;
			actions?: Snippet;
			class?: string;
			children?: Snippet;
		} = $props();
</script>

{#snippet terminalIcon()}<SquareTerminal class="lucide" />{/snippet}

<div data-slot="terminal" dir="ltr" class={cn("dark min-w-0 overflow-hidden rounded-card border bg-background text-foreground", className)} {...rest}>
	<WindowChrome {title} dots={false} icon={icon ?? terminalIcon} {actions} />
	{@render children?.()}
</div>
