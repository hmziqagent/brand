<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { QuestionsProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: QuestionsProps & Omit<HTMLAttributes<HTMLDivElement>, keyof QuestionsProps | "class"> & { class?: string; children?: Snippet } = $props();
</script>

<div data-slot="questions" class={cn("max-w-[52rem] border-t", className)} {...rest}>
	{@render children?.()}
</div>
