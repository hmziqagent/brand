<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const bubbleReactionsVariants = tv({
		base: "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-muted px-2 py-1 text-sm ring-3 ring-card has-[button]:p-0",
		variants: {
			side: {
				top: "top-0 -translate-y-3/4",
				bottom: "bottom-0 translate-y-3/4",
			},
			align: {
				start: "start-3",
				end: "end-3",
			},
		},
		defaultVariants: {
			side: "bottom",
			align: "end",
		},
	});

	export type BubbleReactionsSide = VariantProps<typeof bubbleReactionsVariants>["side"];
	export type BubbleReactionsAlign = VariantProps<typeof bubbleReactionsVariants>["align"];
</script>

<script lang="ts">
	import type { Snippet } from "svelte";
	import { cn, type WithElementRef, type WithoutChildren } from "$brand/brand-utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		side = "bottom",
		align = "end",
		children,
		...restProps
	}: WithoutChildren<WithElementRef<HTMLAttributes<HTMLDivElement>>> & {
			side?: BubbleReactionsSide;
			align?: BubbleReactionsAlign;
			children?: Snippet;
		} = $props();
</script>

<div
	bind:this={ref}
	data-slot="bubble-reactions"
	data-align={align}
	data-side={side}
	class={cn(bubbleReactionsVariants({ side, align }), className)}
	{...restProps}
>
	{@render children?.()}
</div>
