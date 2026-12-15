<script lang="ts">
	import type { QuestionProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";
	import Minus from "@lucide/svelte/icons/minus";
	import Plus from "@lucide/svelte/icons/plus";
	import { cn } from "$brand/brand-utils.js";
	import Marker from "./marker.svelte";
	import NumberedHeading from "./numbered-heading.svelte";
	import Tag from "./tag.svelte";

	let {
		question,
		open = false,
		number,
		topic,
		class: className,
		children,
		...rest
	}: Omit<QuestionProps, "question"> & Omit<HTMLAttributes<HTMLDetailsElement>, keyof QuestionProps | "children"> & {
		question?: string | import("svelte").Snippet;
		children?: import("svelte").Snippet;
		class?: string;
	} = $props();
</script>

<details data-slot="question" {open} class={cn("group/q border-b", className)} {...rest}>
	<summary class="flex cursor-pointer list-none items-center gap-3 rounded-control py-6 font-medium transition-colors outline-none hover:text-brand-ink focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
		{#if number === undefined}
			<Marker class="text-muted-foreground group-open/q:bg-current group-open/q:text-brand-ink" />
		{:else}
			<NumberedHeading {number} class="text-brand-ink" />
		{/if}
		<span>{#if typeof question === "string"}{question}{:else if question}{@render question()}{/if}</span>
		{#if topic}<Tag class="ms-auto">{topic}</Tag>{/if}
		<span class={cn("text-muted-foreground", topic ? "ms-3" : "ms-auto")} aria-hidden="true">
			<Plus class="lucide size-4 group-open/q:hidden" />
			<Minus class="lucide hidden size-4 group-open/q:block" />
		</span>
	</summary>
	<div class={cn("max-w-2xl pe-8 pb-6 text-sm text-muted-foreground", number === undefined ? "ps-6" : "ps-12")}>{@render children?.()}</div>
</details>
