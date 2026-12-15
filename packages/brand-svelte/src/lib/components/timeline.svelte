<script lang="ts" generics="T">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { TimelineProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		variant = "stack",
		current,
		node,
		item,
		"data-slot": slot = "timeline",
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLOListElement>, "class"> &
		TimelineProps<T> & {
			class?: string;
			node?: Snippet<[T, number]>;
			item?: Snippet<[T, number]>;
		} = $props();

	let ol: HTMLOListElement | undefined = $state();
	let line = $state({ top: 0, height: 0, fill: 0 });
	let passed = $state(0);

	$effect(() => {
		if (variant !== "rail" || !ol) return;
		const el = ol;
		let raf = 0;
		const measure = () => {
			raf = 0;
			const nodes = [...el.querySelectorAll<HTMLElement>("[data-node]")];
			if (!nodes.length) return;
			const box = el.getBoundingClientRect();
			const ys = nodes.map((n) => {
				const r = n.getBoundingClientRect();
				return r.top + r.height / 2 - box.top;
			});
			const first = ys[0];
			const last = ys[ys.length - 1];
			const reading = window.innerHeight * 0.45 - box.top;
			line = { top: first, height: Math.max(0, last - first), fill: Math.max(0, Math.min(last - first, reading - first)) };
			passed = ys.filter((y) => y <= reading).length;
		};
		const kick = () => {
			if (!raf) raf = requestAnimationFrame(measure);
		};
		const ro = new ResizeObserver(kick);
		ro.observe(el);
		window.addEventListener("scroll", kick, { passive: true });
		window.addEventListener("resize", kick);
		kick();
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			window.removeEventListener("scroll", kick);
			window.removeEventListener("resize", kick);
		};
	});
</script>

<ol {...rest} bind:this={ol} data-slot={slot} data-variant={variant} class={cn(variant === "stack" ? "flex flex-col" : "relative", className)}>
	{#if variant === "rail"}
		<span aria-hidden="true" class="absolute start-[calc(0.40625rem-0.5px)] w-px bg-border" style:top="{line.top}px" style:height="{line.height}px"></span>
		<span aria-hidden="true" class="absolute start-[calc(0.40625rem-0.5px)] w-px bg-primary" style:top="{line.top}px" style:height="{line.fill}px"></span>
	{/if}
	{#each items as entry, i (i)}
		{@const on = current?.(entry, i) ?? false}
		<li class={cn("relative", variant === "rail" && "pb-16 ps-8 last:pb-0 md:pb-24 md:ps-12", variant === "stack" && "pb-12 ps-8 last:pb-0 before:absolute before:top-[0.42rem] before:start-0 before:z-10 before:size-3.25 before:rounded-full before:border-[1.75px] before:border-primary before:bg-background", variant === "stack" && i < items.length - 1 && "after:absolute after:top-[1.45rem] after:bottom-1 after:start-[calc(0.4rem-0.5px)] after:w-px after:bg-border", variant === "axis" && "min-w-0 pt-8")}>
			{#if variant === "axis"}<span aria-hidden="true" class="absolute top-[7px] -end-8 start-0 h-px bg-border"></span>{/if}
			{#if variant !== "stack"}
				{#if node}
					{@render node(entry, i)}
				{:else if variant === "rail"}
					<span data-node aria-hidden="true" data-passed={i < passed ? "" : undefined} class={cn("absolute top-[0.42rem] start-0 z-10 size-3.25 rounded-full border bg-background transition-colors duration-200 motion-reduce:transition-none border-foreground/35 data-[passed]:border-primary", on && "border-primary bg-primary")}></span>
				{:else}
					<span data-node aria-hidden="true" class={cn("absolute top-0 start-0 size-[15px] rounded-full border bg-background", on ? "border-primary" : "border-foreground/45")}></span>
				{/if}
			{/if}
			{#if item}{@render item(entry, i)}{/if}
		</li>
	{/each}
</ol>
