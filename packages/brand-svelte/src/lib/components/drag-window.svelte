<script lang="ts">
	import type { Snippet } from "svelte";
	import type { DragWindowProps } from "@hmziqrs/brand-core/props";
	import Move from "@lucide/svelte/icons/move";
	import { dragClamp, dragRoom } from "@hmziqrs/brand-core/changelog";
	import { cn } from "$brand/brand-utils.js";
	import Glass from "./glass.svelte";
	import WindowChrome from "./window-chrome.svelte";
	import { brandkit_kit_drag_window_drag } from "$paraglide/messages/brandkit_kit_drag_window_drag.js";

	let {
		title,
		drag = true,
		bounds = "[data-window-bounds]",
		labels,
		class: className,
		children,
		...rest
	}: DragWindowProps & { class?: string; children: Snippet } = $props();

	const dragLabel = $derived(labels?.drag ?? brandkit_kit_drag_window_drag());

	let box: HTMLElement | undefined = $state();
	let x = $state(0);
	let y = $state(0);
	let held = $state(false);
	let start = { px: 0, py: 0, x: 0, y: 0 };
	let room = { left: 0, right: 0, top: 0, bottom: 0 };

	function down(e: PointerEvent) {
		if (!drag || !box || e.button !== 0) return;
		const host = (box.closest(bounds) as HTMLElement | null) ?? box.parentElement;
		if (!host) return;
		room = dragRoom(host.getBoundingClientRect(), box.getBoundingClientRect(), { x, y });
		start = { px: e.clientX, py: e.clientY, x, y };
		held = true;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function move(e: PointerEvent) {
		if (!held) return;
		x = dragClamp(start.x + e.clientX - start.px, room.left, room.right);
		y = dragClamp(start.y + e.clientY - start.py, room.top, room.bottom);
	}
</script>

{#snippet dragHint()}
	<span class="inline-flex items-center gap-2 text-xs"><Move class="lucide size-4" /><span class="hidden sm:inline">{dragLabel}</span></span>
{/snippet}

<figure bind:this={box} data-slot="drag-window" class={cn("relative m-0", held && "z-30", className)} style:translate={x || y ? `${x}px ${y}px` : undefined} {...rest}>
	<Glass
		variant="frost"
		class="overflow-hidden rounded-overlay border border-background/25 shadow-overlay transition-shadow duration-200 motion-reduce:transition-none dark:border-foreground/25"
	>
		<WindowChrome
			{title}
			role="presentation"
			onpointerdown={down}
			onpointermove={move}
			onpointerup={() => (held = false)}
			onpointercancel={() => (held = false)}
			ondblclick={() => ((x = 0), (y = 0))}
			class={cn("font-mono", drag && "cursor-grab touch-none active:cursor-grabbing")}
			actions={drag ? dragHint : undefined}
		/>
		{@render children()}
	</Glass>
</figure>
